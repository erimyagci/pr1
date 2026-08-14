/**
 * Fixed-order categorical palette (validated for CVD-safe adjacency —
 * see dataviz skill). Assign by position, never cycle or re-sort by value.
 */
export const CATEGORICAL_PALETTE = [
  "#2a78d6", // blue
  "#eb6834", // orange
  "#1baf7a", // aqua
  "#eda100", // yellow
  "#e87ba4", // magenta
  "#008300", // green
  "#4a3aa7", // violet
  "#e34948", // red
] as const;

/** Sequential single-hue ramp (brand blue) for magnitude-over-time charts. */
export const SEQUENTIAL_HUE = "#4f46e5";

export function colorForIndex(index: number): string {
  return CATEGORICAL_PALETTE[index % CATEGORICAL_PALETTE.length];
}
