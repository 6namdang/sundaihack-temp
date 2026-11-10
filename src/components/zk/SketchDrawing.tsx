import type { Stroke } from "@/lib/idea-pages";
import { strokeSegments } from "@/lib/sketch-brush";

export function SketchDrawing({ strokes }: { strokes: Stroke[] }) {
  return <svg role="img" aria-label="My sketch" viewBox="0 0 800 500" className="aspect-[8/5] w-full bg-card"><title>My sketch</title>{strokes.map((stroke, i) => <g key={i}>{strokeSegments(stroke).map((segment, j) => <line key={j} x1={segment.x1} y1={segment.y1} x2={segment.x2} y2={segment.y2} stroke={stroke.color.startsWith("--") ? `var(${stroke.color})` : stroke.color} strokeWidth={segment.width} opacity={segment.opacity} strokeLinecap="round" />)}</g>)}</svg>;
}