export const WIDTH = 600;
export const PAD_LEFT = 48;
export const PAD_RIGHT = 12;
export const PAD_TOP = 16;
export const PAD_BOTTOM = 28;

export const GRID_COLOR = "#2c2c2a";
export const AXIS_COLOR = "#383835";
export const MUTED_COLOR = "#898781";
export const SURFACE_COLOR = "#0a0a0a";

// Fixed categorical order (dark-mode steps) — never reassigned by rank, only by
// each exercise's stable sort_order, so a given exercise always gets the same color.
export const CATEGORICAL_COLORS = [
  "#3987e5", // blue
  "#d95926", // orange
  "#199e70", // aqua
  "#c98500", // yellow
  "#d55181", // magenta
  "#008300", // green
  "#9085e9", // violet
  "#e66767", // red
];

export function niceStep(max: number, targetTicks = 4) {
  const rough = max / targetTicks;
  if (rough <= 0) return 1;
  const magnitude = Math.pow(10, Math.floor(Math.log10(rough)));
  const residual = rough / magnitude;
  let step: number;
  if (residual > 5) step = 10 * magnitude;
  else if (residual > 2) step = 5 * magnitude;
  else if (residual > 1) step = 2 * magnitude;
  else step = magnitude;
  return step || 1;
}

export function formatVolume(v: number) {
  return v.toLocaleString("pt-BR");
}

export function formatShortDate(iso: string) {
  if (!iso) return "";
  const [, m, d] = iso.split("-");
  return `${d}/${m}`;
}

export function formatDate(iso: string) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}
