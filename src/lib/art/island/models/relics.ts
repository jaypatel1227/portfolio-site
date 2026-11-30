import { sculpture } from "./sculpt";

export function bonfire() {
  const s = sculpture(31, 41, 27);
  // Sculpted volcanic ash basin with warm ember core and slender weathered bone shards.
  s.orb([0, 1, 0], [13, 2, 10], (x, _y, z) => {
    const r = Math.hypot(x / 13, z / 10);
    return r > 0.84 ? "#2f2a31" : r > 0.56 ? "#453d44" : "#613e38";
  });
  s.orb([0, 3, 0], [8, 2, 7], (x, y, z) => {
    const r = Math.hypot(x, z);
    return r < 3.6 && y >= 2 ? "#c45633" : r < 5.4 ? "#7d3e34" : (x + z) % 3 === 0 ? "#5a5054" : "#3f373e";
  });
  for (const [x0, z0, x1, z1, y0, y1] of [
    [-10, -2, -3, 1, 2, 4], [9, -3, 3, 1, 2, 4], [-7, 6, -2, 2, 2, 4],
    [8, 5, 3, 2, 2, 4], [-3, -7, 1, -2, 2, 4],
  ]) {
    s.rod([x0, y0, z0], [x1, y1, z1], 0, "#cfc3b2");
    s.dot(x0, y0, z0, "#e5dac8");
  }
  for (const [sx, sy, sz] of [[-6, 3, 3], [6, 3, -2]]) {
    s.orb([sx, sy, sz], [2, 1, 2], "#d8cbb8");
    s.dot(sx, sy, sz + 1, "#352d33");
  }
  // Delicate tapered flame tongues licking the lower blade without obscuring the silhouette.
  for (const [x, z, h, w] of [[0, 0, 15, 3], [3, 1, 11, 2], [-3, -1, 12, 2], [1, 3, 9, 1], [-2, -3, 10, 1]]) {
    for (let y = 4; y < h; y++) {
      const t = (y - 4) / (h - 4);
      const r = Math.max(0, Math.round(w * (1 - t * 0.9)));
      const sway = Math.round(Math.sin(y * 0.6 + x) * (0.6 + t * 1.1));
      if (r === 0) s.dot(x + sway, y, z, y < 10 ? "#ff9e42" : "#e35a2f");
      else s.orb([x + sway, y, z], [r, 0, r], (px, _py, pz) =>
        Math.hypot(px, pz) < r * 0.5 && y < h - 3 ? "#fff2b3" : y < 10 ? "#ff9e42" : "#d9502c");
    }
  }
  // Slender coiled dark-iron sword planted at an iconic tilt: crisp helical twist, swept S-guard, pommel.
  for (let y = 5; y <= 29; y++) {
    const cx = Math.round((y - 6) * 0.16);
    const phase = (y - 5) * 0.62;
    const tx = Math.round(1.7 * Math.cos(phase));
    const tz = Math.round(1.4 * Math.sin(phase));
    const hot = y < 12;
    s.box(cx, y, 0, cx, y, 0, hot ? "#7a443a" : "#3a3946");
    s.dot(cx + tx, y, tz, hot ? "#ffb366" : "#9c9698");
    s.dot(cx - tx, y, -tz, hot ? "#c95f38" : "#565363");
  }
  s.rod([-3, 27, 0], [4, 30, 0], 1, "#4e474d");
  s.rod([4, 30, 0], [11, 28, 0], 1, "#8d8278");
  s.dot(-4, 26, 0, "#7c726c");
  s.dot(12, 27, 0, "#b0a292");
  s.rod([4, 30, 0], [6, 37, 0], 1, "#523a33");
  for (let y = 31; y <= 36; y += 2) s.dot(5 + Number(y >= 34), y, 1, "#b89568");
  s.orb([6, 38, 0], [2, 1, 2], "#a89882");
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
  const s = sculpture(61, 42, 53), slate = "#3c435f", basalt = "#262d46", ridge = "#626a8a";
  // Broad stepped circular stone dais with concentric bevel rings.
  for (let y = 0; y <= 5; y++) {
    const extent = 28 - Math.floor(y / 2) * 2;
    s.orb([0, y, 0], [extent, 1, extent - 4], (x, _py, z) => {
      const r = Math.hypot(x, z * extent / (extent - 4));
      if (y === 5 && Math.abs(r - 18) < 1.1) return "#645a78";
      if (y === 5 && Math.abs(r - 11) < 0.9) return "#4f4a68";
      return r > extent - 1.8 ? (y % 2 ? "#424a66" : "#5b627f") : basalt;
    });
  }
  // Bold curved stone prongs sweeping outward and curving inward like giant parentheses.
  for (const side of [-1, 1]) {
    for (let y = 5; y <= 39; y++) {
      const t = (y - 5) / 34;
      const breadth = Math.max(1, Math.round(5.6 * (1 - t) ** 1.15));
      const x = side * Math.round(18 + 7 * Math.sin(t * Math.PI) - 7 * t ** 2.6);
      const z = -3 - Math.round(3 * t);
      for (let dx = -breadth; dx <= breadth; dx++) {
        const depth = Math.max(0, Math.round((breadth - Math.abs(dx)) * 0.85));
        const edgeLight = side * dx < 0;
        const ink = Math.abs(dx) === breadth ? ridge : edgeLight ? "#555c7c" : slate;
        s.box(x + dx, y, z - depth, x + dx, y, z + depth, ink);
        if (dx === 0 && y < 30) s.dot(x, y, z + depth, y < 11 ? "#c66376" : "#6b7294");
      }
    }
  }
  // Ring of subtle carved basalt runes around the platform.
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4, x = Math.round(Math.sin(a) * 16), z = Math.round(Math.cos(a) * 11);
    s.dot(x, 6, z, i % 2 ? "#8c7a9c" : "#626a8a");
  }
  // Central floating faceted ember-crystal core above its carved stone socket.
  s.orb([0, 6, -1], [5, 1, 5], "#454c68");
  for (let dy = -4; dy <= 4; dy++) {
    const rad = Math.max(0, 3 - Math.abs(dy));
    for (let dz = -rad; dz <= rad; dz++) for (let dx = -rad; dx <= rad; dx++) {
      if (Math.abs(dx) + Math.abs(dz) > rad) continue;
      const inner = Math.abs(dx) + Math.abs(dz) + Math.abs(dy) <= 1;
      s.dot(dx, 13 + dy, -1 + dz, inner ? "#ffe7b3" : dy >= 0 ? "#f2735e" : "#b84052");
    }
  }
  // Tasteful miniature koa ukulele resting neatly across the front rim.
  s.orb([-8, 7, 15], [4, 1, 3], "#8e4d39"); s.orb([-3, 7, 13], [3, 1, 2], "#a86448");
  s.orb([-8, 8, 15], [4, 0, 3], "#ba7452"); s.orb([-3, 8, 13], [3, 0, 2], "#ba7452");
  s.orb([-4, 9, 13], [1, 0, 1], "#2e242c");
  s.dot(-8, 9, 15, "#4a3330");
  s.rod([0, 8, 12], [11, 8, 7], 0, "#5c3b3c");
  s.box(10, 8, 5, 13, 9, 8, "#8c4e44");
  s.rod([-7, 9, 15], [11, 9, 7], 0, "#e2ceb0");
  for (const x of [11, 12]) for (const z of [5, 8]) s.dot(x, 9, z, "#d4d8d2");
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
  const s = sculpture(27, 7, 27);
  // Thick ancient gold coin with milled/beaded rim and recessed bronze field.
  s.orb([0, 1, 0], [12, 2, 12], (x, _y, z) => {
    const r = Math.hypot(x, z);
    if (r > 10.2) return Math.cos(Math.atan2(z, x) * 20) > 0 ? "#f7cf73" : "#9c6738";
    return "#b0763d";
  });
  for (let z = -11; z <= 11; z++) for (let x = -11; x <= 11; x++) {
    const r = Math.hypot(x, z);
    if (r <= 11.4) {
      const ink = r > 10.1 ? "#ffe699" : r > 9.0 ? "#7a4a28" : "#8f5930";
      s.dot(x, 3, z, ink);
      if (r > 10.3 && Math.cos(Math.atan2(z, x) * 20) > 0.2) s.dot(x, 4, z, "#ffeaa6");
    }
  }
  // High-contrast embossed gold skull relief + flanking laurel pips.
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
    const px = i - 7, pz = j - 5;
    if (c === "#") {
      s.dot(px, 4, pz, i + j < 10 ? "#fff1b8" : "#f4c964");
      if (j <= 3 && i >= 3 && i <= 10) s.dot(px, 5, pz, "#fff4c6");
    }
  }));
  // Deep dark eye sockets & nasal cavity for instant skull readability.
  for (const x of [-3, 2]) s.box(x, 3, -1, x + 1, 3, 0, "#4a2c1c");
  s.dot(0, 3, 1, "#4a2c1c");
  for (const sign of [-1, 1]) for (let z = -5; z <= 5; z += 2) {
    s.dot(sign * (Math.abs(z) < 3 ? 8 : 7), 4, z, "#f2c66a");
  }
  return s;
}

export function placeSetting() {
  const s = sculpture(55, 27, 29);
  for (const x of [-21, 21]) {
    s.rod([x, 0, -12], [x, 15, -5], 2, "#695247");
    s.rod([x, 0, 12], [x, 15, 5], 2, "#795c49");
    s.box(x - 1, 6, -9, x + 1, 7, 9, "#936e50");
  }
  s.box(-21, 6, -1, 21, 8, 1, "#6e5446");
  s.box(-24, 13, -10, 24, 15, 10, "#78604e");
  for (let i = 0; i < 4; i++) {
    s.box(-26, 16, -12 + i * 6, 26, 18, -7 + i * 6, i % 2 ? "#9f7b5e" : "#916d54");
    if (i < 3) s.box(-26, 18, -7 + i * 6, 26, 18, -7 + i * 6, "#6f5343");
  }
  for (const x of [-23, 23]) for (const z of [-10, 9]) s.dot(x, 18, z, "#5c4a42");
  // Pressed metal ration tray: crisp beveled rim, recessed two-part well, khaki paste portion.
  s.box(-20, 19, -8, 1, 20, 8, "#474842");
  s.box(-19, 21, -7, 0, 21, 7, "#b6b298");
  s.box(-18, 21, -6, -1, 21, 6, "#7d7a68");
  s.box(-17, 21, -5, -6, 22, 5, "#4d4c42");
  s.box(-16, 23, -4, -7, 23, 4, "#8a8552");
  for (const [x, z, w] of [[-14, -1, 2], [-10, 1, 3], [-8, -1, 2]]) {
    s.orb([x, 23, z], [w, 1, 2], (px, py) => px < 0 && py >= 0 ? "#b0a76b" : "#928c58");
  }
  // Side compartment + cutlery.
  s.box(-4, 21, -5, -2, 21, 5, "#676558");
  s.rod([3, 20, 5], [6, 20, -5], 0, "#ccd2c2"); s.orb([6, 20, -6], [1, 1, 2], "#aeb8ac");
  // Striped cloth mat and ceramic bowl.
  s.box(11, 19, -10, 18, 19, 10, "#5c7a78");
  for (const x of [12, 17]) s.box(x, 19, -10, x, 19, 10, "#c6c4a4");
  s.orb([14, 21, 4], [3, 2, 3], "#c89a72");
  s.orb([14, 23, 4], [3, 1, 3], "#e8cfa8");
  s.orb([14, 23, 4], [2, 1, 2], "#63463c");
  return s;
}

export function stool() {
  const s = sculpture(17, 16, 17);
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    s.rod([6*x, 0, 6*z], [4*x, 11, 4*z], 1, "#6c5149");
  }
  for (const side of [-5, 5]) {
    s.rod([side, 4, -5], [side, 4, 5], 1, "#8b674d");
    s.rod([-5, 5, side], [5, 5, side], 0, "#826047");
  }
  for (let z = -7; z <= 7; z++) {
    const w = Math.round(Math.sqrt(62 - z*z));
    s.box(-w, 10, z, w, 12, z, "#70574c");
    s.box(-w, 13, z, w, 13, z, z === -3 || z === 3 ? "#89654b" : z > 3 ? "#a27a56" : "#ac8460");
  }
  return s;
}
