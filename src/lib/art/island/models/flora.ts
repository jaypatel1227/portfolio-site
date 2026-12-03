import { fill, model, type VoxelModel } from "../voxel/grid";

export function mushroom(): VoxelModel {
  const m = model(11, 11, 11);
  fill(m, (x, y, z) => {
    if (y < 7 && Math.hypot(x + Number(y < 3), z) < (y === 4 || y === 0 ? 2.1 : 1.5)) return y === 4 ? 11 : 21;
    if (y >= 5 && (x / 5.3) ** 2 + (z / 5.2) ** 2 + ((y - 5) / 4.8) ** 2 < 1)
      return y === 5 ? (Math.abs(x) === Math.abs(z) ? 11 : 21) : (x + 2) ** 2 + (z - 1) ** 2 <= 1 || (x - 2) ** 2 + (z + 2) ** 2 <= 2 ? 18 : y < 7 ? 19 : 20;
    return 0;
  });
  return m;
}

export function grass(): VoxelModel {
  const m = model(9, 11, 9);
  fill(m, (x, y, z) => {
    if (Math.abs(z) < 1 && Math.abs(x - Math.floor(y * y / 35)) < (y < 4 ? 1.5 : 0.6)) return y > 7 ? 8 : 10;
    if (y < 6 && x === -2 - Math.floor(y / 3) && z === -1 - Math.floor(y / 3)) return 10;
    if (y < 8 && x === -Math.floor(y * 0.48) && z === Math.floor(y * 0.24)) return 10;
    if (y < 6 && x === Math.floor(y * 0.3) && z === -Math.floor(y * 0.5)) return 7;
    return 0;
  });
  return m;
}

export function mushroomCluster(): VoxelModel {
  const m = model(17, 15, 17);
  fill(m, (x, y, z) => {
    // Main curved cream toadstool stalk with flared mossy-earth base and delicate gill ring.
    const bend = y < 4 ? -1 : y > 7 ? 0.5 : 0;
    const stemR = Math.hypot(x - bend, z);
    if (y < 9 && stemR < (y === 0 ? 2.6 : y === 5 ? 2.2 : 1.75)) {
      if (y === 0 && stemR > 1.7) return 10;
      return y === 5 ? 11 : x < bend ? 11 : 21;
    }
    // Main rounded crimson-coral toadstool dome with fluted underside gills and crisp cream spots.
    if (y >= 7) {
      const cap = (x / 6.3) ** 2 + (z / 6.2) ** 2 + ((y - 7.2) / 5.8) ** 2;
      if (cap < 1) {
        if (y === 7) return (Math.abs(x) + Math.abs(z)) % 2 === 0 ? 11 : 21;
        const spot =
          (x + 2.5) ** 2 + (z - 1.5) ** 2 <= 1.8 ||
          (x - 2.6) ** 2 + (z + 2.0) ** 2 <= 2.0 ||
          (x + 0.5) ** 2 + (z + 3.2) ** 2 <= 1.4 ||
          (x - 2.2) ** 2 + (z - 2.6) ** 2 <= 1.3;
        if (spot && y >= 9) return 18;
        return y <= 8 ? 19 : cap > 0.78 && x + z < 0 ? 19 : 20;
      }
    }
    // Companion baby mushroom sprouting cleanly beside the main stalk.
    const bx = x - 4.5, bz = z - 3.0;
    if (y < 5 && Math.hypot(bx, bz) < (y === 0 ? 1.5 : 1.05)) return y === 0 ? 11 : 21;
    if (y >= 4 && (bx / 3.0) ** 2 + (bz / 2.9) ** 2 + ((y - 4.2) / 2.7) ** 2 < 1) {
      if (y === 4) return 11;
      if (Math.hypot(bx - 0.8, bz + 0.6) < 0.95 && y >= 6) return 18;
      return y === 5 ? 19 : 20;
    }
    return 0;
  });
  return m;
}
