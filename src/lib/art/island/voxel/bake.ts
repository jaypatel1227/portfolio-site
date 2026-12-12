import * as THREE from "three";
import { type VoxelModel } from "./grid";
import { finish } from "./steps";
import { surfaceLayers, surfaceMesh, type Face } from "./surface";

function pixelFilters(texture: THREE.Texture) {
  texture.magFilter = texture.minFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  texture.colorSpace = THREE.SRGBColorSpace;
}

export function pixelTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  pixelFilters(texture);
  return texture;
}

export function bakeStack(m: VoxelModel, palette: readonly string[], options?: { topTint?: number }) {
  return finish(bakeLayers(m, palette, options));
}

/** Paint the stack's bands onto its outer shell, not a full alpha-tested plane per slice. */
export function* bakeLayers(m: VoxelModel, palette: readonly string[], { topTint = 0.18 }: { topTint?: number } = {}) {
  if (!Number.isFinite(topTint) || topTint < 0 || topTint > 1) throw new RangeError("Top tint must be between zero and one");
  const byHeight: Face[][] = [];
  let area = 0, widest = 1;
  yield* surfaceLayers(m, false, (f) => {
    (byHeight[f.h] ??= []).push(f); area += f.w * f.h; widest = Math.max(widest, f.w);
  });

  // Extruded gutters protect small faces from sampling empty atlas texels.
  const width = area ? Math.max(widest + 2, Math.ceil(Math.sqrt(area))) : 1;
  let x = 0, y = 0, row = 0;
  function place(f: Face) {
    if (x + f.w + 2 > width) { x = 0; y += row; row = 0; }
    x += f.w + 2; row = Math.max(row, f.h + 2);
  }
  const faces: Face[] = [];
  for (let h = byHeight.length - 1; h > 0; h--) {
    for (const f of byHeight[h] ?? []) {
      if (faces.length % 128 === 0) yield;
      faces.push(f);
      place(f);
    }
  }
  const height = Math.max(1, y + row), pixels = new Uint8Array(4 * width * height);
  x = y = row = 0;
  const sky = new THREE.Color("#98b6c5"), shade = new THREE.Color();
  // A soft key from above/front separates planes without painting dark rings
  // across faces, fur or glass. Bake the overhang shadows into the same atlas.
  const light = [0.70, 0.82, 0.58, 1, 0.64, 0.92];
  const inks = palette.map(color => new THREE.Color(color));
  // Cache only combinations present on the shell; zero means not painted yet.
  const colors = new Uint32Array(m.height * inks.length * 12);
  const mesh = surfaceMesh(m, faces.length), uv = new Float32Array(faces.length * 8), p = [0, 0, 0];
  const mw = m.width, mh = m.height, md = m.depth, cells = m.cells;
  const strideX = 1, strideY = mw * md, strideZ = mw;
  for (let n = 0; n < faces.length; n++) {
    if (n % 128 === 0) yield;
    const f = faces[n], u = (f.d + 1) % 3, v = (f.d + 2) % 3;
    place(f);
    const left = x - f.w - 1, top = y + 1, side = f.d * 2 + Number(f.sign > 0);
    const ox = f.d === 0 ? f.sign : 0, oz = f.d === 2 ? f.sign : 0;
    const checkOverhang = f.d !== 1;
    for (let j = 0; j < f.h; j++) for (let i = 0; i < f.w; i++) {
      p[f.d] = f.layer; p[u] = f.i + i; p[v] = f.j + j;
      const vx = p[0], vy = p[1], vz = p[2];
      const cellIdx = vy * strideY + vz * strideZ + vx * strideX;
      const index = cells[cellIdx];
      if (index >= inks.length) throw new RangeError(`Missing voxel palette index ${index}`);
      let overhang = 0;
      if (checkOverhang) {
        const nx = vx + ox, ny = vy + 1, nz = vz + oz;
        if (nx >= 0 && nx < mw && ny < mh && nz >= 0 && nz < md) {
          overhang = cells[ny * strideY + nz * strideZ + nx];
        }
      }
      const key = ((vy * inks.length + index) * 6 + side) * 2 + Number(!!overhang);
      if (!colors[key]) {
        shade.copy(inks[index]).multiplyScalar(light[side] * (0.88 + 0.18 * vy / m.height));
        if (side === 3) shade.lerp(sky, topTint * 0.55);
        else if (vy % 3 === 0) shade.multiplyScalar(0.95);
        if (overhang) shade.multiplyScalar(0.72);
        colors[key] = shade.getHex() + 1;
      }
      const c = colors[key] - 1;
      const k = ((top + j) * width + left + i) * 4;
      pixels[k] = c >> 16; pixels[k + 1] = c >> 8; pixels[k + 2] = c; pixels[k + 3] = 255;
    }
    for (let j = 0; j < f.h; j++) {
      const start = ((top + j) * width + left) * 4, end = start + f.w * 4;
      pixels.copyWithin(start - 4, start, start + 4);
      pixels.copyWithin(end, end - 4, end);
    }
    const start = (top * width + left - 1) * 4, end = start + (f.w + 2) * 4;
    pixels.copyWithin(start - width * 4, start, end);
    pixels.copyWithin(start + f.h * width * 4, start + (f.h - 1) * width * 4, end + (f.h - 1) * width * 4);
    mesh.quad(f);
    const at = n * 8;
    uv[at] = uv[at + 6] = left / width;
    uv[at + 1] = uv[at + 3] = top / height;
    uv[at + 2] = uv[at + 4] = (x - 1) / width;
    uv[at + 5] = uv[at + 7] = (top + f.h) / height;
  }
  yield;
  const texture = new THREE.DataTexture(pixels, width, height);
  pixelFilters(texture); texture.needsUpdate = true;
  const geometry = mesh.finish();
  yield;
  geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return { geometry, material: new THREE.MeshBasicMaterial({ map: texture }) };
}
