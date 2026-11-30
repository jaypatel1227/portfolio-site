import { sculpture, type Sculpture } from "./sculpt";

const cream = "#fff2ce", ivory = "#e7d5ac", shade = "#a73449";
const blue = "#358ca7", teal = "#1f5a6e", black = "#302e40";
const inks: Record<string, [string, number]> = {
  k: ["#303647", 2], r: ["#ef423a", 4], d: ["#be2e34", 3], b: ["#1c84d6", 3], t: ["#1e5791", 2],
  h: ["#7be0f7", 4], y: ["#f7b538", 4], w: ["#fffaf0", 4], s: ["#e6c4a8", 3], p: ["#e88476", 4],
};
// Raised ink: the three-pointed cap, bells, white face, red nose/smile and pleated ruff stand proud.
const jester = [
  "..............kkkk.............",
  ".............krrrrk............",
  "............krrrrwwk...........",
  "...........krrrrrkwwk..........",
  "..........krrrrrrrrkk..........",
  "....kkk..krrrrrrrrrrk..kkk.....",
  "...kyyykkrrrrrrrrrrrrkkyyyk....",
  "..kyyyyyyddrrrrrrrrddyyyyyyk...",
  ".kyyykkydrrrrrrrrrrrrdykkyyyk..",
  ".kyyk..kdrrrrrrrrrrrrdk..kyyk..",
  "kwwk...krkkkkkkkkkkkkrk...kwwk.",
  "kwwk...kswwwwwwwwwwwwsk...kwwk.",
  ".kk...kswwwwwwwwwwwwwwsk...kk..",
  "......kswkkwwwwwwwwkkwsk.......",
  "......kswkkwwwwwwwwkkwsk.......",
  "......kswwwwwrrrrwwwwwsk.......",
  "......kpwwwwwrrrrwwwwwpk.......",
  "......ksswwwwwrrwwwwwssk.......",
  ".......ksrrwwwwwwwwrrsk........",
  ".......kswrrrrrrrrrrwsk........",
  "........kswrrrrrrrrwsk.........",
  ".........ksswwwwwwssk..........",
  "......kkkhhksswwsskbhhkk.......",
  "....khhbbbhhkkwwkkhhbbbhhk.....",
  "..khhbbbbbbbhhhhhhbbbbbbbhhk...",
  ".khbbbbtbbbhhbbbbhhbbbtbbbbhk..",
  "ktbbkkttbbhhbbbbbbhhbbttkkbbtk.",
  "kyyk..ktbhhbbkkkkbbhhbtk..kyyk.",
  ".kk...ktbbbkk....kkbbbbtk..kk..",
  "......ktbkk........kkbbtk......",
  "......kyk............kyk.......",
];
const letters = [
  ["111","001","001","101","111"], ["111","101","101","101","111"], ["101","101","110","101","101"],
  ["111","100","110","100","111"], ["110","101","110","101","101"],
];
function legend(u: number, v: number) {
  const letter = letters[Math.floor(v / 6)];
  return v >= 0 && v < 29 && u >= 0 && u < 3 && letter?.[v % 6]?.[u] === "1";
}

const blueprint = [
  "..........bbbbbb.........",
  ".........bwwwwwwb........",
  "....bbb.bwwwwwwwwb.bbb...",
  "...bwwwbwwwwwwwwwwbwwwb..",
  "..bwwbbwwwwwwwwwwwwbbwwb.",
  "..bwb..bwwbbwwbbwwb..bwb.",
  ".......bwwwwwwwwwwb......",
  ".......bwwwwbbwwwwb......",
  "........bwwbbbbwwb.......",
  "........bwwwwwwwwb.......",
  ".....bbbwwwwwwwwwwbbb....",
  "....bwwwwbbwwwwbbwwwwb...",
  "....bwwb..bwwwwb..bwwb...",
  "..........bwwwwb.........",
];
const banana = [
  ".............kk..........",
  "............kggk.........",
  "...........kyyyk.........",
  "..........kyyyyyk........",
  ".........kyyyyyyyk.......",
  "........kyyyyyyyyk.......",
  ".......kyyyyyyyykk.......",
  "......kyyyyyyyykk........",
  ".....kyyyyyyyykk.........",
  "....kyyyyyyyykk..........",
  "...kyyyyyyykkk...........",
  "..kyyyyyykkk.............",
  "..kyyyykkk...............",
  "...kkkkk.................",
];

function card(s: Sculpture, cx: number, baseZ: number, roll: number, kind: "face" | "blueprint" | "banana") {
  const ca = Math.cos(roll), sa = Math.sin(roll), half = kind === "face" ? 19 : 16;
  const height = kind === "face" ? 54 : 46;
  for (let y = 1; y < 60; y++) for (let x = -38; x <= 38; x++) {
    const u = Math.round((x - cx) * ca + (y - 3) * sa), v = Math.round(-(x - cx) * sa + (y - 3) * ca);
    const edge = Math.min(half - Math.abs(u), v, height - v);
    if (edge < 0 || Math.abs(u) > half - 2 && (v < 2 || v > height - 2)) continue;
    const z = baseZ - Math.round((y - 3) * 0.36);
    const grain = Math.abs(u + v) % 5 === 0 || Math.abs(u - v) % 5 === 0;
    const medallion = Math.abs(u) + Math.abs(v - height / 2) * 0.78;
    const back = edge < 2 ? cream : edge === 3 || Math.abs(medallion - 10) < 1.1 ? "#e6b48a" :
      medallion < 7 ? "#b34344" : grain ? "#c65d5c" : "#7c2f3f";
    s.box(x, y, z - 2, x, y, z, edge === 0 ? "#9c8776" : ivory);
    s.dot(x, y, z - 2, back);
    let ink = cream, rise = 1;
    if (kind === "blueprint") {
      const grid = (u + 32) % 6 === 0 || (v + 32) % 6 === 0;
      ink = edge < 2 ? "#e8f3ff" : grid ? "#2d7ad6" : "#1c5eb8";
      if (Math.abs(u) <= 12) {
        const g = blueprint[32 - v]?.[u + 12];
        if (g === "w") { ink = "#f5fbff"; rise = 3; }
        else if (g === "b") { ink = "#133f82"; rise = 2; }
      }
      if (legend(u + 14, 43 - v) || legend(14 - u, v - 3)) { ink = "#cbe6ff"; rise = 2; }
    }
    if (kind === "banana") {
      ink = edge < 2 ? ivory : "#fff6dc";
      if (Math.abs(u) <= 12) {
        const g = banana[32 - v]?.[u + 12];
        if (g === "y") { ink = "#f5cf42"; rise = 3; }
        else if (g === "g") { ink = "#6d8c3e"; rise = 3; }
        else if (g === "k") { ink = "#4b382a"; rise = 2; }
      }
      if (legend(u + 14, 43 - v) || legend(14 - u, v - 3)) { ink = "#b57a2a"; rise = 2; }
    }
    if (kind === "face") {
      ink = edge < 1 ? ivory : "#fffaf0";
      if (Math.abs(u) <= 15) {
        const glyph = jester[44 - v]?.[u + 15], pixel = inks[glyph];
        if (pixel) {
          [ink, rise] = pixel;
          if (v >= 23 && v <= 33 && (glyph === "y" || glyph === "r" || glyph === "p" || glyph === "k")) rise = 5;
        }
      }
      if (legend(u + 17, 51 - v) || legend(17 - u, v - 3)) { ink = teal; rise = 2; }
    }
    s.box(x, y, z + 1, x, y, z + rise, ink);
  }
}

export function jokerCard() {
  const s = sculpture(45, 62, 29);
  card(s, 0, 7, 0.02, "face");
  return s;
}

export function* cardFan() {
  const s = sculpture(79, 54, 41);
  card(s, -19, -3, 0.28, "blueprint");
  yield;
  card(s, 19, -2, -0.26, "banana");
  yield;
  for (const [cx, cz, count, ink] of [[-12, 10, 2, shade], [12, 10, 2, blue]] as const) {
    for (let i = 0; i < count; i++) for (let z = -4; z <= 4; z++) for (let x = -4; x <= 4; x++) {
      const r = Math.hypot(x, z);
      if (r > 4.2) continue;
      const stripe = r > 2.8 && Math.cos(Math.atan2(z, x) * 6 + i) > 0.2;
      s.dot(cx + x, i * 2, cz + z, black);
      s.dot(cx + x, 1 + i * 2, cz + z, stripe ? cream : ink);
    }
  }
  return s;
}
