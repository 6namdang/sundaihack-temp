import { useId } from "react";
import { Button } from "@/components/ui/button";
import type { Rating } from "@/lib/reflection";

// Stops run light -> dark: icy blue, peach, lavender, rose, purple.
const STOP_COLORS = [
  { color: "var(--color-reflect)", text: "var(--foreground)" },
  { color: "var(--color-spark)", text: "var(--foreground)" },
  { color: "var(--color-tinker)", text: "var(--foreground)" },
  { color: "var(--color-express)", text: "var(--foreground)" },
  { color: "var(--color-primary)", text: "var(--primary-foreground)" },
] as const;

export function ReflectionScale({ label, value, onChange, meanings, connection = false }: {
  label: string;
  value: Rating | null;
  onChange: (value: Rating | null) => void;
  meanings: readonly [string, string, string, string, string];
  connection?: boolean;
}) {
  const id = useId();
  const numeric = typeof value === "number" ? value : null;
  const shown = numeric ?? 3;
  const stopColor = numeric !== null ? STOP_COLORS[numeric - 1] : null;
  const selectedMeaning = numeric !== null ? `${numeric} of 5 · ${meanings[numeric - 1]}` : value === "not-sure" ? "Not sure" : value === "not-part" ? "Not part of this session" : "No answer selected";
  return <fieldset className="min-w-0">
    <legend id={`${id}-label`} className="font-medium">{label}</legend>
    <div className="mt-3">
      <p aria-live="polite" className="min-h-8">
        {numeric !== null
          ? <span className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold" style={{ backgroundColor: stopColor!, color: numeric === 3 ? "var(--primary-foreground)" : "var(--foreground)" }}>{meanings[numeric - 1]}</span>
          : <span className="text-sm text-muted-foreground">Slide to answer</span>}
      </p>
      <input
        type="range"
        min={1}
        max={5}
        step={1}
        value={shown}
        aria-labelledby={`${id}-label`}
        aria-valuetext={numeric !== null ? `${numeric} of 5, ${meanings[numeric - 1]}` : "No answer selected"}
        aria-describedby={`${id}-endpoints`}
        onChange={(event) => onChange(Number(event.target.value) as 1 | 2 | 3 | 4 | 5)}
        className="reflection-slider mt-2 w-full"
        data-empty={numeric === null || undefined}
        style={{ "--thumb": stopColor ?? "var(--muted-foreground)" } as React.CSSProperties}
      />
      <div aria-hidden="true" className="mt-1 flex justify-between px-1">
        {STOP_COLORS.map((color, index) => <span key={color} className="h-2 w-2 rounded-full transition-transform" style={{ backgroundColor: color, transform: numeric === index + 1 ? "scale(1.6)" : undefined }} />)}
      </div>
      <div aria-hidden="true" className="mt-1 flex justify-between text-xs text-muted-foreground">
        <span>{meanings[0]}</span>
        <span>{meanings[4]}</span>
      </div>
      <p id={`${id}-endpoints`} className="sr-only">Slider from 1, {meanings[0]}, to 5, {meanings[4]}</p>
      <p role="status" className="sr-only">{selectedMeaning}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {(["not-sure", ...(connection ? ["not-part" as const] : [])] as const).map((alternative) => <label key={alternative} className={`relative flex min-h-11 cursor-pointer items-center rounded-full border px-3 py-2 text-sm ${value === alternative ? "border-primary bg-secondary" : "bg-card"}`}>
          <input type="radio" name={id} checked={value === alternative} aria-label={alternative === "not-sure" ? "Not sure" : "Not part of this session"} className="peer absolute inset-0 z-10 m-0 h-full min-h-11 w-full min-w-11 cursor-pointer opacity-0" onChange={() => onChange(alternative)} onClick={() => { if (value === alternative) onChange(null); }} />
          <span className="pointer-events-none absolute inset-0 rounded-md peer-focus-visible:outline-3 peer-focus-visible:outline-ring peer-focus-visible:outline-offset-3" />
          {alternative === "not-sure" ? "Not sure" : "Not part of this session"}
        </label>)}
        {value !== null && <Button variant="plain" className="min-h-11 px-3 text-sm text-muted-foreground underline underline-offset-4" onClick={() => onChange(null)} aria-label={`Clear answer: ${label}`}>Clear</Button>}
      </div>
    </div>
  </fieldset>;
}
