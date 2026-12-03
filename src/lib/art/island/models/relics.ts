import { sculpture } from "./sculpt";

export function bonfire() {
  const s = sculpture(35, 47, 31);
  // Compact volcanic ash mound with bleached bone fragments and glowing ember heart.
  s.orb([0, 1, 0], [14, 2, 12], (x, _y, z) => {
    const r = Math.hypot(x / 14, z / 12);
    return r > 0.82 ? "#353139" : r > 0.54 ? "#595258" : "#784336";
  });
  s.orb([0, 3, 0], [9, 2, 8], (x, y, z) => {
    const r = Math.hypot(x, z);
    return r < 4.2 && y >= 2 ? "#e8652c" : r < 6.4 ? "#8c3b2c" : (x + z) % 2 === 0 ? "#857c7a" : "#5e5658";
  });
  for (const [x0, z0, x1, z1, y0, y1] of [
    [-11, -2, -3, 1, 2, 4], [10, -3, 3, 1, 2, 4], [-8, 6, -2, 2, 2, 4],
    [8, 6, 3, 2, 2, 4], [-3, -8, 1, -2, 2, 4], [4, -7, 1, -1, 2, 4],
  ]) {
    s.rod([x0, y0, z0], [x1, y1, z1], 0, "#d8ccba");
    s.dot(x0, y0, z0, "#efe4d2");
  }
  for (const [sx, sy, sz] of [[-7, 3, 4], [7, 3, -2], [-2, 3, 7]]) {
    s.orb([sx, sy, sz], [2, 1, 2], "#dfd3c0");
    s.dot(sx, sy, sz + 1, "#2f282e");
  }
  // Low flickering flames hugging the ash core so the coiled blade silhouette reads cleanly.
  for (const [x, z, h, w] of [[0, 0, 14, 3], [4, 1, 10, 2], [-4, -1, 11, 2], [1, 4, 9, 2], [-2, -4, 9, 1]]) {
    for (let y = 4; y < h; y++) {
      const t = (y - 4) / (h - 4);
      const r = Math.max(0, Math.round(w * (1 - t * 0.9)));
      const sway = Math.round(Math.sin(y * 0.65 + x) * (0.5 + t * 1.1));
      if (r === 0) s.dot(x + sway, y, z, y < 9 ? "#ffa644" : "#e3542b");
      else s.orb([x + sway, y, z], [r, 0, r], (px, _py, pz) =>
        Math.hypot(px, pz) < r * 0.5 && y < h - 3 ? "#fff4bd" : y < 9 ? "#ff9b3d" : "#d94a28");
    }
  }
  // Iconic Dark Souls Coiled Sword: continuous forged helical iron blade, molten lower heat,
  // curled asymmetric forged crossguard, leather grip, and pommel ring.
  let prevA: [number, number, number] | null = null;
  let prevB: [number, number, number] | null = null;
  for (let y = 5; y <= 34; y++) {
    const cx = Math.round((y - 6) * 0.14);
    const phase = (y - 5) * 0.48;
    const rad = y < 11 ? 2.1 : y > 30 ? 1.6 : 2.5;
    const tx = Math.round(rad * Math.cos(phase));
    const tz = Math.round(rad * Math.sin(phase));
    const hot = y < 13;
    const ptA: [number, number, number] = [cx + tx, y, tz];
    const ptB: [number, number, number] = [cx - tx, y, -tz];
    if (prevA) s.rod(prevA, ptA, 0, hot ? "#ffae54" : "#969094");
    if (prevB) s.rod(prevB, ptB, 0, hot ? "#c74c2c" : "#3f3e4a");
    s.dot(...ptA, hot ? "#fff0b2" : "#c2bcb8");
    s.dot(...ptB, hot ? "#e86332" : "#565363");
    if (y % 2 === 0) s.dot(cx, y, 0, hot ? "#ff8b3d" : "#4a4856");
    prevA = ptA;
    prevB = ptB;
  }
  // Swept asymmetric forged iron crossguard with curled tips.
  const gx = 4, gy = 34;
  s.rod([gx - 8, gy - 2, 0], [gx, gy, 0], 1, "#4c4852");
  s.rod([gx, gy, 0], [gx + 8, gy + 1, 0], 1, "#8c8582");
  s.dot(gx - 9, gy - 4, 0, "#756d6e");
  s.dot(gx + 9, gy - 1, 0, "#b8afa6");
  s.orb([gx, gy, 0], [2, 1, 2], "#635d63");
  // Wrapped dark leather grip + forged ring pommel.
  s.rod([gx, gy + 1, 0], [gx + 2, gy + 8, 0], 1, "#4d352e");
  for (let y = gy + 2; y <= gy + 7; y += 2) s.dot(gx + 1 + Number(y > gy + 4), y, 1, "#a6825c");
  s.orb([gx + 2, gy + 10, 0], [2, 2, 1], "#9a9188");
  s.dot(gx + 2, gy + 10, 0, "#292630");
  return s;
}

export function* plasmaBlade() {
  const s = sculpture(79, 87, 29);
  // Subtle dark basalt cradle leaving the Covenant hilt and emitters clearly visible.
  for (const [x, z, w, h] of [[-5, -2, 8, 4], [5, 1, 7, 3], [0, -4, 6, 6]]) {
    s.orb([x, 0, z], [w, h, 5], (px, py, pz) => py + pz * 0.5 > h * 0.65 ? "#5b6a78" : px < 0 ? "#2e3847" : "#3e4b58");
  }
  function bladePoint(x: number, y: number, z: number): [number, number, number] {
    return [Math.round(x * 0.94 + y * 0.34 - 4), Math.round(y * 0.94 - x * 0.34 + 7), z];
  }
  // Sleek curved metallic Covenant cross-grip and twin plasma emitter housings.
  s.rod(bladePoint(-11, 11, 0), bladePoint(11, 11, 0), 2, "#595e75");
  s.rod(bladePoint(-8, 12, 1), bladePoint(8, 12, 1), 1, "#c4cbd9");
  s.orb(bladePoint(0, 11, 0), [3, 2, 2], "#42465b");
  for (let x = -6; x <= 6; x += 3) s.dot(...bladePoint(x, 11, 2), "#d6dced");
  for (const side of [-1, 1]) {
    s.rod([side * 4, 2, -2], bladePoint(side * 10, 11, -2), 1, "#454a60");
    s.rod(bladePoint(side * 4, 13, 0), bladePoint(side * 11, 15, 0), 1, "#70728f");
    s.orb(bladePoint(side * 11, 12, 0), [3, 4, 2], "#4d4c6b");
    s.orb(bladePoint(side * 11, 13, 1), [2, 3, 2], "#ced4e6");
    // Glowing cyan plasma emitter vents feeding the blade roots.
    s.orb(bladePoint(side * 10, 16, 1), [2, 2, 1], "#aef7ff");
  }
  // Parallel-curving twin plasma blades: hooked Covenant heel, fuller midsection,
  // clean central channel, and sweeping parallel needle tips.
  const outline = [
    [0.00, 8, 9],
    [0.06, 9, 16],
    [0.14, 10, 20],
    [0.22, 8, 19],
    [0.32, 5, 16],
    [0.45, 4, 13],
    [0.62, 4, 11],
    [0.80, 4, 8],
    [0.92, 4, 6],
    [1.00, 5, 5],
  ];
  for (const side of [-1, 1]) {
    yield;
    const length = side > 0 ? 75 : 73;
    const rows = Array.from({ length: length + 1 }, (_, y) => {
      const t = y / length, k = outline.findIndex((p, i) => i > 0 && p[0] >= t);
      const a = outline[k - 1], b = outline[k], f = (t - a[0]) / (b[0] - a[0]);
      const inner = Math.round(a[1] + (b[1] - a[1]) * f), outer = Math.round(a[2] + (b[2] - a[2]) * f);
      return { inner, outer, ridge: inner + Math.round((outer - inner) * 0.45) };
    });
    for (let py = 4; py < s.voxels.height; py++) for (let x = -39; x <= 39; x++) {
      const i = side * Math.round((x + 4) * 0.94 - (py - 7) * 0.34);
      const y = Math.round((py - 7) * 0.94 + (x + 4) * 0.34);
      if (!rows[y]) continue;
      const { inner, outer, ridge } = rows[y];
      if (i < inner || i > outer) continue;
      const dx = Math.abs(i - ridge);
      const depth = Math.max(0, Math.min(i - inner, outer - i, 3 - Math.floor(dx / 3)));
      const z = -Math.round(6 * y / length);
      const vein = Math.abs(i - ridge - Math.round(1.2 * Math.sin(y * 0.28))) < 1;
      const ink = i === outer ? "#f6ffff" : i === inner ? "#d7d0ff" : vein || dx <= 1 ? "#ecffff" :
        dx <= 2 ? "#7be0ff" : i < ridge ? "#6b66e8" : "#58aef8";
      s.box(x, py, z - depth, x, py, z + depth, ink);
    }
  }
  return s;
}

export function teleporter() {
  const s = sculpture(63, 46, 55), slate = "#3a4052", basalt = "#232735", ridge = "#5e657a";
  // Heavy weathered Risk of Rain 2 circular stone pedestal with glowing red-orange rune core.
  for (let y = 0; y <= 5; y++) {
    const extent = 28 - Math.floor(y / 2) * 2;
    s.orb([0, y, 0], [extent, 1, extent - 4], (x, _py, z) => {
      const r = Math.hypot(x, z * extent / (extent - 4));
      if (y === 5 && r < 7) return r < 3.5 ? "#ffcf70" : "#e85432";
      if (y === 5 && Math.abs(r - 12.5) < 1.1) return "#d94b32";
      if (y === 5 && Math.abs(r - 19) < 1.0) return "#5d6478";
      return r > extent - 2 ? (y % 2 ? "#42495c" : "#5a6275") : basalt;
    });
  }
  // Massive iconic twin curved basalt horns sweeping wide and curling sharply inward at the tips.
  for (const side of [-1, 1]) {
    for (let y = 5; y <= 43; y++) {
      const t = (y - 5) / 38;
      const breadth = Math.max(1, Math.round(6.2 * (1 - t) ** 1.05));
      const x = side * Math.round(18 + 8 * Math.sin(t * Math.PI * 0.92) - 12 * t ** 2.3);
      const z = -2 - Math.round(4 * Math.sin(t * Math.PI * 0.6));
      for (let dx = -breadth; dx <= breadth; dx++) {
        const depth = Math.max(1, Math.round((breadth - Math.abs(dx)) * 0.85));
        const innerFace = side * dx < 0;
        const ink = Math.abs(dx) === breadth ? ridge : innerFace ? "#4f566c" : slate;
        s.box(x + dx, y, z - depth, x + dx, y, z + depth, ink);
        // Glowing red-orange energy seam running up the inside of each teleporter horn.
        if (side * dx === -breadth + 1 && y >= 7 && y <= 34) {
          s.dot(x + dx, y, z + depth, y % 3 === 0 ? "#ff9f52" : "#e04c34");
        }
      }
    }
  }
  // Glowing red-orange central summoning crystal above the stone core.
  for (let dy = -3; dy <= 3; dy++) {
    const rad = Math.max(0, 3 - Math.abs(dy));
    for (let dz = -rad; dz <= rad; dz++) for (let dx = -rad; dx <= rad; dx++) {
      if (Math.abs(dx) + Math.abs(dz) > rad) continue;
      s.dot(dx, 13 + dy, -2 + dz, Math.abs(dx) + Math.abs(dz) + Math.abs(dy) <= 1 ? "#fff0ad" : "#ff6638");
    }
  }
  // Faithful Risk of Rain 2 Ukulele propped at a clean angle on the front rim:
  // unmistakable warm koa figure-8 body, cream rosette soundhole, bridge, fretted neck,
  // 4 pale strings, slotted headstock with 4 metallic pegs, and delicate electric sparks.
  const ux = -4, uy = 8, uz = 16;
  // Tilted ukulele coordinate helper: u = across neck/body, v = along body->headstock, w = thickness.
  const ukePt = (u: number, v: number, w: number): [number, number, number] => [
    Math.round(ux + v * 0.86 - u * 0.25),
    Math.round(uy + v * 0.36 + w * 0.92 + u * 0.12),
    Math.round(uz - v * 0.34 - u * 0.94 + w * 0.28),
  ];
  // Classic figure-8 body: wider lower bout (v=-5) + pinched waist (v=0) + upper bout (v=4).
  for (let v = -10; v <= 8; v++) for (let u = -7; u <= 7; u++) {
    const lower = ((u / 6.2) ** 2 + ((v + 4.5) / 5.5) ** 2) <= 1;
    const upper = ((u / 4.8) ** 2 + ((v - 3.5) / 4.4) ** 2) <= 1;
    if (!lower && !upper) continue;
    const lowerEdge = ((u / 5.1) ** 2 + ((v + 4.5) / 4.5) ** 2) > 1;
    const upperEdge = ((u / 3.8) ** 2 + ((v - 3.5) / 3.4) ** 2) > 1;
    const rim = (!lower || lowerEdge) && (!upper || upperEdge);
    for (let w = 0; w <= 2; w++) {
      const ink = w < 2 || rim ? "#6e3820" : v < -1 ? "#c97a3e" : "#d98b4a";
      s.dot(...ukePt(u, v, w), ink);
    }
    // Crisp dark soundhole + bright cream rosette ring centered at (u=0, v=1).
    const hole = Math.hypot(u, v - 1);
    if (hole < 1.8) s.dot(...ukePt(u, v, 2), "#1e161b");
    else if (hole < 2.7) s.dot(...ukePt(u, v, 2), "#f5e3be");
  }
  // Wooden bridge below the soundhole.
  for (let u = -2; u <= 2; u++) s.dot(...ukePt(u, -4, 3), "#4a2418");
  // Straight dark rosewood fretboard neck with silver fret ticks.
  for (let v = 7; v <= 19; v++) {
    for (let u = -1; u <= 1; u++) {
      s.dot(...ukePt(u, v, 1), "#4a2a20");
      s.dot(...ukePt(u, v, 2), v % 3 === 0 ? "#b8b4ad" : "#36201c");
    }
  }
  // Slotted ukulele headstock + 4 metallic tuning pegs.
  for (let v = 20; v <= 24; v++) for (let u = -2; u <= 2; u++) {
    s.dot(...ukePt(u, v, 1), "#7a4024");
    s.dot(...ukePt(u, v, 2), "#9c5630");
  }
  for (const pv of [21, 23]) for (const pu of [-3, 3]) s.dot(...ukePt(pu, pv, 2), "#e6ebe8");
  // Pale ukulele strings running cleanly from bridge to headstock.
  for (const su of [-1, 1]) s.rod(ukePt(su, -4, 3), ukePt(su, 20, 3), 0, "#faf4e1");
  // Subtle RoR2 electric cyan sparks crackling off the lower bout edge without hiding the wood.
  s.dot(...ukePt(-7, -5, 3), "#7ef2ff");
  s.dot(...ukePt(-8, -4, 4), "#e0fdff");
  s.dot(...ukePt(7, -3, 3), "#7ef2ff");
  s.dot(...ukePt(8, -2, 4), "#e0fdff");
  return s;
}

export function teleporterWisps() {
  const s = sculpture(63, 46, 55);
  // Iconic Risk of Rain 2 floating red-orange particle wisps drifting around the teleporter prongs.
  const wisps: [number, number, number][] = [
    [-22, 14, 10], [-18, 26, -12], [-12, 34, 8], [-25, 22, -4],
    [22, 16, -8], [19, 28, 11], [11, 36, -6], [26, 20, 4],
    [-4, 24, 16], [5, 29, -15], [-14, 12, -16], [15, 11, 14],
    [0, 38, 2], [-8, 19, 13],
  ];
  for (const [x, y, z] of wisps) {
    s.dot(x, y, z, "#ffea9c");
    s.dot(x, y - 1, z, "#ff6836");
    s.dot(x + (x > 0 ? -1 : 1), y, z, "#e3462d");
  }
  return s;
}

export function fieldKit() {
  const s = sculpture(29, 34, 15);
  // Wall-mounted L4D2 First Aid Cabinet: steel backplate, open hollow enamel box, red cross header,
  // two upright red First Aid Kits on the lower shelf, and pain pills + bandages on the upper shelf.
  s.box(-10, 1, -6, 10, 32, -5, "#8f989e");
  for (const [bx, by] of [[-9, 3], [9, 3], [-9, 30], [9, 30]]) s.dot(bx, by, -4, "#4b5259");
  // Hollow cabinet shell: dark steel interior back wall, enamel side walls, bottom, and top header.
  s.box(-9, 2, -5, 9, 31, -4, "#dce0dc");
  s.box(-8, 3, -4, 8, 25, -4, "#363e47");
  s.box(-9, 2, -4, -9, 31, 3, "#dce0dc");
  s.box(9, 2, -4, 9, 31, 3, "#dce0dc");
  s.box(-9, 2, -4, 9, 2, 3, "#dce0dc");
  s.box(-9, 26, -4, 9, 31, 3, "#dce0dc");
  s.box(-8, 17, -3, 8, 18, 2, "#a9b2b5");
  s.box(-8, 3, -3, 8, 3, 2, "#8f989e");
  s.box(-9, 26, 3, 9, 31, 4, "#f1f2ec");
  s.box(-9, 31, -5, 9, 32, 4, "#bfc7c6");
  s.box(-1, 27, 4, 1, 30, 4, "#cc2e30");
  s.box(-3, 28, 4, 3, 29, 4, "#cc2e30");
  s.box(-9, 25, 3, 9, 25, 4, "#b83536");
  s.box(-9, 2, 3, 9, 2, 4, "#aeb7b9");
  for (const kx of [-4, 4]) {
    s.box(kx - 3, 4, -3, kx + 3, 14, 1, "#c83534");
    s.box(kx - 3, 4, 2, kx + 3, 14, 2, "#de443f");
    s.box(kx - 2, 6, 2, kx + 2, 12, 2, "#f5efe1");
    s.box(kx, 7, 2, kx, 11, 2, "#c82d2f");
    s.box(kx - 1, 9, 2, kx + 1, 9, 2, "#c82d2f");
    s.box(kx - 1, 15, -1, kx + 1, 16, 1, "#353136");
  }
  s.box(-6, 19, -2, -3, 23, 1, "#e58a33");
  s.box(-6, 20, 1, -3, 22, 1, "#f4eee0");
  s.box(-6, 24, -2, -3, 25, 1, "#f2f1eb");
  s.box(0, 19, -2, 3, 23, 1, "#efe8d8");
  s.box(1, 20, 1, 2, 22, 1, "#c93838");
  s.box(5, 19, -1, 7, 24, 0, "#5ca36b");
  s.dot(6, 24, 0, "#dce4df");
  s.box(-11, 3, 3, -9, 25, 7, "#e6e9e4");
  s.box(-10, 4, 4, -10, 24, 6, "#c2cac9");
  s.box(-11, 11, 6, -11, 17, 6, "#cc2e30");
  s.box(-11, 13, 5, -11, 15, 7, "#cc2e30");
  s.box(-9, 12, 7, -9, 15, 7, "#59626a");
  return s;
}

export function obol() {
  const s = sculpture(73, 8, 63);
  function coin(cx: number, cz: number, r: number, y: number, hero: boolean) {
    s.orb([cx, y, cz], [r, 1, r], (x, _y, z) => {
      const d = Math.hypot(x, z);
      return d > r - 1.6 ? (Math.cos(Math.atan2(z, x) * 16) > 0 ? "#f7cf73" : "#9c6738") : "#b57a3c";
    });
    for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
      const d = Math.hypot(dx, dz);
      if (d <= r - 0.3) {
        s.dot(cx + dx, y + 1, cz + dz, d > r - 1.5 ? "#ffe99e" : d > r - 2.6 ? "#7d4d28" : "#965e30");
      }
    }
    if (!hero) {
      // Embossed skull glyph on smaller scattered Obol coins.
      s.orb([cx, y + 2, cz - 1], [Math.max(2, Math.floor(r * 0.45)), 0, Math.max(2, Math.floor(r * 0.4))], "#ffe896");
      s.dot(cx - 1, y + 2, cz, "#52301d");
      s.dot(cx + 1, y + 2, cz, "#52301d");
      return;
    }
    // Crisp Charon skull relief on the hero coin.
    const stamp = [
      "....######....",
      "..##########..",
      ".############.",
      ".############.",
      ".##...##...##.",
      ".##...##...##.",
      "..####..####..",
      "...########...",
      "....#.##.#....",
      "....#.##.#....",
    ];
    stamp.forEach((row, j) => row.split("").forEach((c, i) => {
      const px = cx + i - 7, pz = cz + j - 5;
      if (c === "#") {
        s.dot(px, y + 2, pz, i + j < 10 ? "#fff3be" : "#f4c964");
        if (j <= 3 && i >= 3 && i <= 10) s.dot(px, y + 3, pz, "#fff7cf");
      }
    }));
    for (const x of [-3, 2]) s.box(cx + x, y + 1, cz - 1, cx + x + 1, y + 1, cz, "#4a2c1c");
    s.dot(cx, y + 1, cz + 1, "#4a2c1c");
  }
  // A shimmering cluster of 7 gold Charon's Obol coins scattered across the pond shallows.
  coin(0, 0, 11, 1, true);
  coin(-19, -11, 7, 1, false);
  coin(18, -14, 6, 1, false);
  coin(-22, 13, 6, 1, false);
  coin(16, 15, 7, 1, false);
  coin(-4, -20, 6, 1, false);
  coin(25, 1, 6, 1, false);
  return s;
}

export function placeSetting() {
  const s = sculpture(55, 28, 29);
  // Classic RimWorld 1x2 Wooden Table: straight corner legs, warm ochre planks, dark RimWorld border.
  for (const x of [-23, 21]) for (const z of [-11, 9]) {
    s.box(x, 0, z, x + 2, 15, z + 2, "#6c482c");
    s.box(x, 0, z, x, 15, z, "#4d321e");
  }
  s.box(-23, 12, -10, 23, 14, 10, "#754f30");
  // Dark brown RimWorld outline border around the warm golden-ochre plank tabletop.
  s.box(-26, 15, -13, 26, 18, 13, "#4d321e");
  s.box(-25, 16, -12, 25, 18, 12, "#bd874a");
  for (let i = 0; i < 4; i++) {
    const z0 = -11 + i * 6;
    s.box(-24, 18, z0, 24, 18, Math.min(11, z0 + 4), i % 2 ? "#c89354" : "#b88144");
    if (i < 3) s.box(-24, 18, z0 + 5, 24, 18, z0 + 5, "#7d5331");
  }
  // Authentic RimWorld Nutrient Paste Meal (MealNutrientPaste):
  // molded light-grey cafeteria tray with thick pale grey-tan/khaki nutrient paste glop mound.
  function pasteTray(ox: number, oz: number, baseY: number) {
    s.box(ox - 11, baseY, oz - 7, ox + 11, baseY + 1, oz + 7, "#5e625c");
    s.box(ox - 10, baseY + 1, oz - 6, ox + 10, baseY + 2, oz + 6, "#d9dcd6");
    // Recessed compartmentalized wells.
    s.box(ox - 9, baseY + 2, oz - 5, ox + 2, baseY + 2, oz + 5, "#aeb3ab");
    s.box(ox + 4, baseY + 2, oz - 5, ox + 9, baseY + 2, oz - 1, "#aeb3ab");
    s.box(ox + 4, baseY + 2, oz + 1, ox + 9, baseY + 2, oz + 5, "#aeb3ab");
    // Big globby scoop of unmistakable grey-beige RimWorld nutrient paste in the main well.
    s.orb([ox - 4, baseY + 3, oz], [5, 2, 4], (px, py) => py > 0 ? "#c2c29d" : px < 0 ? "#9c9d78" : "#878966");
    s.orb([ox - 3, baseY + 5, oz], [3, 1, 2], "#d1d1ad");
    s.orb([ox + 6, baseY + 3, oz - 3], [2, 1, 1], "#a8aa84");
  }
  pasteTray(-9, 0, 19);
  pasteTray(13, 1, 19);
  return s;
}

export function stool() {
  const s = sculpture(17, 16, 17);
  // Classic RimWorld Wooden Stool: 4 straight wooden legs + ochre square-rounded seat with dark rim.
  for (const x of [-6, 4]) for (const z of [-6, 4]) {
    s.box(x, 0, z, x + 2, 11, z + 2, "#6c482c");
    s.box(x, 0, z, x, 11, z, "#4d321e");
  }
  for (const side of [-5, 5]) {
    s.box(side, 4, -5, side, 5, 5, "#7c5534");
    s.box(-5, 4, side, 5, 5, side, "#7c5534");
  }
  s.box(-7, 11, -7, 7, 13, 7, "#4d321e");
  s.box(-6, 12, -6, 6, 13, 6, "#c28c4e");
  for (const z of [-2, 2]) s.box(-6, 13, z, 6, 13, z, "#8c6038");
  return s;
}

export function frinos() {
  const s = sculpture(29, 23, 29);
  // Hades 2 — Frinos the familiar toad: wide squat emerald-olive body, pale cream throat pouch,
  // folded hind haunches & webbed toes, wide frog smile, and big bulging golden eyes.
  // Folded muscular hind legs + splayed webbed back feet.
  for (const side of [-1, 1]) {
    s.orb([side * 8, 4, -3], [4, 4, 5], (x, y) => y > 1 ? "#3e7842" : "#2c5931");
    s.orb([side * 10, 1, 1], [3, 1, 3], "#36693a");
    for (const tz of [-1, 1, 3]) s.dot(side * 12, 1, tz, "#4f8c4d");
    // Chubby front arms & little splayed toes.
    s.rod([side * 6, 4, 5], [side * 7, 1, 9], 1, "#448046");
    for (const tx of [-1, 0, 1]) s.dot(side * 7 + tx, 1, 11, "#589954");
  }
  // Wide, chubby round toad torso with dorsal emerald spots and soft yellow-cream throat pouch.
  s.orb([0, 6, 0], [9, 6, 9], (x, y, z) => {
    if (y < -1 && z > -2) return "#dbe4b0";
    if (y < 1 && z > 4) return "#cad698";
    const spot = ((x + 3) ** 2 + (z + 2) ** 2 < 5) || ((x - 4) ** 2 + (z + 1) ** 2 < 5) || (x * x + (z + 5) ** 2 < 5);
    if (y > 2 && spot) return "#24472b";
    return y > 2 ? "#4d8c4b" : y > -1 ? "#3c733e" : "#2e5c32";
  });
  // Soft rounded chin / throat pouch + crisp wide smiling mouth line.
  s.orb([0, 4, 7], [6, 3, 4], (_x, y) => y < 0 ? "#e4ecc0" : "#cdd99c");
  for (let x = -5; x <= 5; x++) s.dot(x, 6, 10 - Math.floor(Math.abs(x) / 3), "#1b291e");
  // Big iconic bulging golden-amber Frinos eyes with horizontal dark pupils & bright catchlights.
  for (const side of [-1, 1]) {
    const ex = side * 5, ey = 12, ez = 5;
    s.orb([ex, ey, ez], [3, 3, 3], (_x, y, z) => z < 1 || y > 1 ? "#3b733e" : "#2b5730");
    s.orb([ex, ey, ez + 1], [2, 2, 2], "#ffd94a");
    s.box(ex - 1, ey, ez + 3, ex + 1, ey, ez + 3, "#151a17");
    s.dot(ex + side, ey + 1, ez + 3, "#fff9d6");
  }
  return s;
}

export function parasol() {
  const s = sculpture(47, 38, 45);
  // Deadlock — Mina's gothic black parasol with rich crimson-red underside resting angled on one side,
  // with a crisp gothic bat perched on top.
  const cx = -3, cy = 12, cz = 0;
  for (let dz = -15; dz <= 15; dz++) for (let dx = -15; dx <= 15; dx++) {
    const r = Math.hypot(dx, dz);
    if (r > 15.2) continue;
    const rib = Math.abs(Math.sin(Math.atan2(dz, dx) * 4)) < 0.15;
    const domeY = Math.round(Math.sqrt(Math.max(0, 15.2 * 15.2 - r * r)) * 0.56);
    const tx = Math.round(cx + dx * 0.74 - domeY * 0.67);
    const ty = Math.round(cy + domeY * 0.74 + dx * 0.67);
    const tz = cz + dz;
    if (ty < 1) continue;
    // Visible crimson-red inner canopy lining & scalloped red edge trim.
    s.dot(tx + 1, ty - 1, tz, r > 11 ? "#e02b3d" : "#a81828");
    s.dot(tx, ty - 1, tz, r > 13.5 ? "#e02b3d" : "#9c1624");
    s.dot(tx, ty, tz, rib ? "#3d3a4a" : r > 14 ? "#d42636" : "#1c1a24");
    if (r < 13.8) s.dot(tx, ty + 1, tz, rib ? "#4c485c" : "#22202c");
  }
  // Finial spike + slender dark handle with crimson crook resting on the ground to one side.
  s.rod([cx - 6, cy + 7, cz], [cx - 10, cy + 11, cz], 0, "#5c576b");
  s.rod([cx + 2, cy - 1, cz], [cx + 18, cy - 11, cz], 0, "#3b3847");
  s.rod([cx + 18, cy - 11, cz], [cx + 21, cy - 9, cz], 0, "#a82432");
  s.dot(cx + 21, cy - 8, cz, "#e03647");
  // Crisp gothic bat perched high on top of the parasol canopy so its silhouette pops clearly.
  const bx = cx - 4, by = cy + 11, bz = cz;
  s.orb([bx, by + 2, bz], [2, 2, 2], "#332e42");
  s.orb([bx, by + 5, bz], [2, 2, 2], "#423c54");
  s.dot(bx - 1, by + 7, bz, "#5a5270");
  s.dot(bx + 1, by + 7, bz, "#5a5270");
  s.dot(bx - 1, by + 5, bz + 2, "#ff4757");
  s.dot(bx + 1, by + 5, bz + 2, "#ff4757");
  for (const side of [-1, 1]) {
    s.rod([bx + side * 2, by + 4, bz], [bx + side * 9, by + 8, bz - 1], 0, "#5a5270");
    s.rod([bx + side * 2, by + 2, bz], [bx + side * 8, by + 4, bz - 1], 0, "#2f2a3d");
    s.rod([bx + side * 5, by + 5, bz - 1], [bx + side * 10, by + 5, bz - 1], 0, "#3a344c");
    s.dot(bx + side * 9, by + 7, bz - 1, "#70678a");
  }
  return s;
}
