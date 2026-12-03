import { random } from "../math";
import { fill, model, type VoxelModel } from "../voxel/grid";

export function rock(seed: number): VoxelModel {
  const m = model(15, 12, 13);
  const phase = random(seed)() * 4;
  fill(m, (x, y, z) => {
    const cap = 9 - Math.max(0, x * 0.67 + z * 0.25, -x * 0.83 + z * 0.53, -z * 0.95);
    if (Math.abs(x) + Math.abs(z) * 0.8 > 8.5 || y > cap + Math.sin(phase + z * 0.4) * 0.7 || x + y + z * 0.45 > 10) return 0;
    const seam = y + x * 0.41 - z * 0.2 - phase - 2;
    if (Math.abs(seam) < 0.55 && z > -3) return 15;
    return x + y + z * 0.45 > 8.5 || y >= 7 ? 14 : seam < -1 && x < 0 ? 12 : 13;
  });
  return m;
}

export function boulderVariant(seed: number, variant: number): VoxelModel {
  const m = model(21, 16, 19);
  const phase = random(seed + variant * 131)() * 6.28;
  const v = ((variant % 4) + 4) % 4;
  fill(m, (x, y, z) => {
    const strata = Math.sin(y * 0.72 + x * 0.24 - z * 0.18 + phase);
    let solid = false;
    let crack = false;
    let mossZone = false;
    let topEdge = false;

    if (v === 0) {
      // Stepped layered slate outcrop with chiseled cliff ledges and lower mossy shelf.
      const step = y > 9 ? 2.4 : y > 5 ? 1.1 : 0;
      const rx = (x + (y > 6 ? 1.5 : 0)) / (9.2 - step);
      const rz = (z - (y > 8 ? 1.0 : 0)) / (7.8 - step * 0.8);
      const plane = Math.max(Math.abs(rx) * 0.92 + Math.abs(rz) * 0.45, Math.abs(rz) * 0.95 + Math.abs(rx) * 0.35);
      const cap = 13.5 - Math.max(0, x * 0.52 + z * 0.3, -x * 0.65 - z * 0.25) + Math.floor(strata * 1.1);
      solid = plane < 1.04 && y <= cap;
      crack = Math.abs(y - 6 + Math.round(x * 0.15)) < 0.6 && z > -2;
      mossZone = y >= 4 && y <= 8 && x < -1 && z > 1 && strata > 0.1;
      topEdge = y >= cap - 1.3;
    } else if (v === 1) {
      // Split twin-lobe granite boulder cleaved by a deep diagonal shadow fissure.
      const cleft = x * 0.72 + z * 0.68;
      const lobeA = ((x + 3.2) / 6.8) ** 2 + ((y - 4.5) / 8.5) ** 2 + ((z + 1.5) / 6.4) ** 2;
      const lobeB = ((x - 3.6) / 6.0) ** 2 + ((y - 3.2) / 6.8) ** 2 + ((z - 2.0) / 5.8) ** 2;
      const inLobe = lobeA < 1.02 || lobeB < 1.02;
      const splitGap = Math.abs(cleft) < 0.85 && y > 3;
      solid = inLobe && !splitGap && y < 14;
      crack = Math.abs(cleft) < 1.6 && y > 2;
      mossZone = (Math.abs(cleft) < 2.2 && y <= 5) || (y <= 3 && z > 2);
      topEdge = y >= 10 || (lobeA > 0.76 && y >= 7 && x + z > -2);
    } else if (v === 2) {
      // Flat-topped glacial capstone with overhanging weathered ledges and lichen crown.
      const overhang = y < 4 ? 1.2 : y < 9 ? 0 : 1.5;
      const d = Math.hypot(x / (9.4 - overhang), z / (7.6 - overhang * 0.85));
      const bevel = Math.abs(x * 0.55 - z * 0.45) > 7.2 && y > 7;
      solid = d < 1.0 + strata * 0.06 && y <= 10 && !bevel;
      crack = (y === 4 || y === 8) && Math.abs(x + z) < 6 && z > 0;
      mossZone = y >= 9 && (Math.sin(x * 0.7 + phase) + Math.cos(z * 0.8 - phase) > 0.65);
      topEdge = y >= 9;
    } else {
      // Rugged twin-stone woodland cairn: tall angular crag + companion leaning stone,
      // centered in Z so its south face meets the circular boulder obstacle footprint cleanly.
      const mainCap = 14.5 - Math.max(0, x * 0.62 - z * 0.35, -x * 0.78 + z * 0.48, -z * 0.85);
      const main = Math.hypot((x + 1.6) / 7.6, z / 7.2) < 1.02 && y <= mainCap;
      const sideCap = 8.4 - Math.max(0, (x - 4.6) * 0.65, -(z - 1.8) * 0.6);
      const side = Math.hypot((x - 4.6) / 4.8, (z - 1.6) / 4.8) < 1.0 && y <= sideCap;
      solid = main || side;
      crack = Math.hypot(x - 2.0, z - 0.6) < 1.5 && y < 6;
      mossZone = (y <= 3 && Math.hypot(x - 1.4, z - 1.2) < 4.5) || (y >= 6 && y <= 8 && x < -2 && z > 0);
      topEdge = (main && y >= mainCap - 1.4) || (side && y >= sideCap - 1.1);
    }

    if (!solid) return 0;
    if (crack) return 12;
    if (mossZone) return y > 7 && strata > 0.3 ? 10 : 9;
    // Strong directional rock facet shading: sunlit top bevels (15/14), cool mid-slate (13), deep base shadow (12).
    const sun = x * 0.5 + y * 0.85 + z * 0.45;
    if (topEdge && sun > 9.0) return 14;
    if (y <= 1 || sun < 2.4) return 12;
    return sun > 6.8 ? 14 : strata < -0.55 ? 12 : 13;
  });
  return m;
}
