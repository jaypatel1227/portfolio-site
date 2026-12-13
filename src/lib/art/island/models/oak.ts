import { random } from "../math";
import { model, type VoxelModel } from "../voxel/grid";

export function greatTree(seed: number): VoxelModel {
  const m = model(87, 83, 75);
  const rng = random(seed);
  const limbs = Array.from({ length: 8 }, (_, i) => {
    const angle = i * Math.PI / 4 + rng() * 0.25;
    return { x: Math.cos(angle) * (18 + rng() * 11), z: Math.sin(angle) * (14 + rng() * 10), y: 44 + rng() * 15 };
  });
  const layers = Array.from({ length: m.height }, (_, y) => {
    const baseR = 6.8 - y * 0.045;
    const maxR = y < 8 ? baseR + (8 - y) * 1.1 : baseR;
    return {
      bend: Math.sin(y * 0.06) * 3,
      baseR,
      maxR2: maxR * maxR,
      crownY: ((y - 63) / 15.5) ** 2,
      limbs: limbs.map(limb => {
        const t = (y - 23) / (limb.y - 23), dy = (y - limb.y - 5) / 13;
        return { ...limb, dy, dy2: dy * dy, branch: t > 0 && t < 1, bx: limb.x * t, bz: limb.z * t,
          offset: 2 * Math.sin(t * 4), radius: (3.8 - t * 1.9) ** 2 };
      }).filter(limb => limb.branch || limb.dy2 < 1.13),
    };
  });
  const sample = (x: number, y: number, z: number): number => {
    const { bend, baseR, maxR2, crownY, limbs: active } = layers[y];
    if (y < 65) {
      const dx = x - bend;
      const dist2 = dx * dx + z * z;
      if (dist2 < maxR2 && Math.abs(dx) < 16 && Math.abs(z) < 16) {
        const roots = y < 8 ? (8 - y) * (0.6 + Math.cos(Math.atan2(z, x) * 7) * 0.5) : 0;
        const r = baseR + roots;
        if (dist2 < r * r)
          return Math.sin(Math.atan2(z, dx) * 11 + y * 0.09) > 0.65 ? 4 : 3;
      }
    }
    if (!active.length && y < 51) return 0;
    if (y >= 51) {
      const crown = ((x + 4) / 21) ** 2 + crownY + ((z + 2) / 17) ** 2;
      if (crown < 1) {
        const sun = Math.sin(x * 0.24 + z * 0.11) + Math.cos(z * 0.31 - y * 0.12);
        return y > 69 && sun > 0.6 ? 8 : y >= 61 || sun > 1.1 ? 7 : 6;
      }
    }
    for (let i = 0; i < active.length; i++) {
      const limb = active[i];
      if (limb.branch && (x - limb.bx + limb.offset) ** 2 + (z - limb.bz) ** 2 < limb.radius) return x > limb.bx ? 4 : 3;
      const dx = (x - limb.x) / 16, dz = (z - limb.z) / 14;
      const d = dx * dx + dz * dz + limb.dy2;
      if (d < 1.13 && d < 1 + 0.11 * Math.cos(dx * 7 + dz * 3) + 0.07 * Math.sin(dz * 8 - limb.dy * 4)) {
        const tuft = Math.cos(x * 0.30 + Math.sin(z * 0.25)) + Math.sin(z * 0.36 + y * 0.18);
        return limb.dy > 0.32 && dx * 0.36 + limb.dy - dz * 0.24 + tuft * 0.22 > 0.82 ? 8 : limb.dy + tuft * 0.22 > -0.16 ? 7 : 6;
      }
    }
    return 0;
  };
  // Skip empty space, but sample occupied layers in their original order.
  // Conservative bounds include every root, branch and canopy lobe.
  const halfX = (m.width - 1) / 2, halfZ = (m.depth - 1) / 2;
  for (let y = 0; y < m.height; y++) {
    const layer = layers[y];
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    const include = (x: number, z: number, rx: number, rz: number) => {
      minX = Math.min(minX, x - rx); maxX = Math.max(maxX, x + rx);
      minZ = Math.min(minZ, z - rz); maxZ = Math.max(maxZ, z + rz);
    };
    if (y < 65) {
      const radius = Math.min(16, Math.sqrt(layer.maxR2));
      include(layer.bend, 0, radius, radius);
    }
    if (y >= 51 && layer.crownY < 1) include(-4, -2, 21, 17);
    for (const limb of layer.limbs) {
      if (limb.branch) {
        const radius = Math.sqrt(limb.radius);
        include(limb.bx - limb.offset, limb.bz, radius, radius);
      }
      if (limb.dy2 < 1.13) {
        const radius = Math.sqrt(1.13 - limb.dy2);
        include(limb.x, limb.z, 16 * radius, 14 * radius);
      }
    }
    const left = Math.max(-halfX, Math.floor(minX)), right = Math.min(halfX, Math.ceil(maxX));
    const front = Math.max(-halfZ, Math.floor(minZ)), back = Math.min(halfZ, Math.ceil(maxZ));
    for (let z = front; z <= back; z++) for (let x = left; x <= right; x++)
      m.cells[(y * m.depth + z + halfZ) * m.width + x + halfX] = sample(x, y, z);
  }
  return m;
}
