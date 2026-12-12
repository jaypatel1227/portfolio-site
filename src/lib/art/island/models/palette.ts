export const PALETTE = ["#000000", "#152330", "#3f374c", "#71586a", "#ab887e", "#193b48", "#285969", "#43808a", "#8cb9aa", "#365959", "#527567", "#ada99a", "#808b8c", "#52627b", "#8195a8", "#b7c9cc", "#d18f58", "#ffd58a", "#ffe9b2", "#a95d69", "#d38483", "#eee1c1", "#557594", "#84a6b4"];

// Keep the original asset/character colors; give the landscape a distinct forest ramp.
export const LANDSCAPE_PALETTE = [
  ...PALETTE.slice(0, 5),
  "#183b32", "#27543e", "#4e8054", "#a5c582", "#34543d", "#66814e",
  ...PALETTE.slice(11),
];

export const CHARACTER_PALETTE = [...PALETTE, "#b8896a", "#3e291e", "#674331", "#f4f3ed", "#5b52a3", "#16b3b0", "#4148a0", "#45474e", "#9f6f51", "#323b78", "#108b8d", "#22bab3", "#303774", "#5056a4", "#9d7158", "#4e3226"];
