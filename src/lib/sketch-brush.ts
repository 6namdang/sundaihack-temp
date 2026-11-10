import type { Stroke } from "./idea-pages";

export const BRUSHES = [
  { id: "pen", label: "Pen", width: 4 },
  { id: "pencil", label: "Pencil", width: 3 },
  { id: "marker", label: "Marker", width: 18 },
  { id: "watercolour", label: "Watercolour", width: 32 },
] as const;
export const SKETCH_INKS = [
  ["--foreground", "Ink"], ["--lead", "Lavender"], ["--first", "Orange"], ["--express", "Rose"],
  ["--together", "Blue"], ["--sketch-red", "Red"], ["--sketch-yellow", "Yellow"], ["--sketch-green", "Green"],
  ["--sketch-teal", "Teal"], ["--sketch-blue", "Deep blue"], ["--sketch-grey", "Grey"], ["--sketch-paper", "White"],
] as const;
export function strokeSegments(stroke: Stroke) {
  const width = stroke.width ?? 4;
  const opacity = stroke.opacity ?? 1;
  return stroke.points.map((point, i) => {
    const previous = stroke.points[Math.max(0, i - 1)] ?? point;
    const pressure = stroke.pressures?.[i] ?? 0.5;
    const weight = stroke.brush ? 0.45 + pressure * 1.1 : 1;
    const layers = stroke.brush === "watercolour" ? [1, 0.72, 0.4] : stroke.brush === "pencil" ? [1, 0.45] : [1];
    return layers.map((layer, index) => ({
      x1: previous[0], y1: previous[1], x2: point[0], y2: point[1],
      width: width * weight * layer,
      opacity: opacity * (stroke.brush === "watercolour" ? 0.08 : stroke.brush === "pencil" ? (index === 0 ? 0.28 : 0.5) : stroke.brush === "marker" ? 0.65 : 1),
    }));
  }).flat();
}