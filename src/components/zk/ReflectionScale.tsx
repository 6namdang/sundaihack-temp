import { useId } from "react";
import { Button } from "@/components/ui/button";
import { ListFilter, RotateCcw } from "lucide-react";
import type { Rating } from "@/lib/reflection";

// Stops run light -> dark: icy blue, peach, lavender, rose, purple.
const STOP_COLORS = [
  { color: "var(--reflection-stop-1)", text: "var(--foreground)" },
  { color: "var(--reflection-stop-2)", text: "var(--foreground)" },
  { color: "var(--reflection-stop-3)", text: "var(--foreground)" },
  { color: "var(--reflection-stop-4)", text: "var(--foreground)" },
  { color: "var(--reflection-stop-5)", text: "var(--primary-foreground)" },
] as const;

export function ReflectionScale({ label, helper, value, onChange, meanings, connection = false }: {
  label: string;
  helper?: string;
  value: Rating | null;
  onChange: (value: Rating | null) => void;
  meanings: readonly [string, string, string, string, string];
  connection?: boolean;
}) {
  const id = useId();
  const numeric = typeof value === "number" ? value : null;
  const shown = numeric ?? 3;
  const stop = numeric !== null ? STOP_COLORS[numeric - 1] : null;
  const selectedMeaning = numeric !== null ? `${numeric} of 5 · ${meanings[numeric - 1]}` : value === "not-sure" ? "Not sure" : value === "not-part" ? "Not part of this session" : "No answer selected";
  return <fieldset className="min-w-0">
    <legend id={`${id}-label`} className="font-medium">{label}</legend>
    {helper && <p id={`${id}-helper`} className="mt-1 text-sm text-muted-foreground">{helper}</p>}
    <div className="mt-3">
      <p aria-live="polite" className="min-h-8">
        {numeric !== null && stop
          ? <span className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold" style={{ backgroundColor: stop.color, color: stop.text }}>{numeric} · {meanings[numeric - 1]}</span>
          : <span className="text-sm text-muted-foreground">{value === null ? "Slide to answer" : selectedMeaning}</span>}
      </p>
      <input
        type="range"
        min={1}
        max={5}
        step={1}
        value={shown}
        aria-labelledby={`${id}-label`}
        aria-valuetext={numeric !== null ? `${numeric} of 5, ${meanings[numeric - 1]}` : "No answer selected"}
        aria-describedby={`${id}-endpoints${helper ? ` ${id}-helper` : ""}`}
        onChange={(event) => onChange(Number(event.target.value) as 1 | 2 | 3 | 4 | 5)}
        onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onChange(shown); } }}
        onPointerUp={(event) => { if (numeric === null) onChange(Number(event.currentTarget.value) as 1 | 2 | 3 | 4 | 5); }}
        className="reflection-slider mt-2 w-full"
        data-empty={numeric === null || undefined}
        style={{ "--thumb": stop?.color ?? "var(--muted-foreground)" } as React.CSSProperties}
      />
      <div aria-hidden="true" className="mt-1 flex justify-between px-1">
        {STOP_COLORS.map((stop, index) => <span key={stop.color} className="h-2 w-2 rounded-full transition-transform" style={{ backgroundColor: stop.color, transform: numeric === index + 1 ? "scale(1.6)" : undefined }} />)}
      </div>
      <div aria-hidden="true" className="mt-1 flex justify-between text-xs text-muted-foreground">
        <span>{meanings[0]}</span>
        <span>{meanings[4]}</span>
      </div>
      <p id={`${id}-endpoints`} className="sr-only">Slider from 1, {meanings[0]}, to 5, {meanings[4]}</p>
      <p role="status" className="sr-only">{selectedMeaning}</p>
      <div className="mt-2 flex flex-wrap items-start gap-2">
        <details><summary title="Choose without dragging" aria-label={`Choose without dragging: ${label}`} className="grid h-11 w-11 list-none place-items-center rounded-full border bg-card"><ListFilter className="size-4" /></summary><select className="mt-2 min-h-11 max-w-full rounded-md border bg-card px-3 text-sm" aria-label={`Choose answer: ${label}`} value={numeric ?? ""} onChange={(event) => onChange(event.target.value ? Number(event.target.value) as 1 | 2 | 3 | 4 | 5 : null)}>
          <option value="">No answer selected</option>
          {meanings.map((meaning, index) => <option key={meaning} value={index + 1}>{index + 1} · {meaning}</option>)}
        </select></details>
        {(["not-sure", ...(connection ? ["not-part" as const] : [])] as const).map((alternative) => <label key={alternative} className={`relative flex min-h-11 cursor-pointer items-center rounded-full border px-3 py-2 text-sm ${value === alternative ? "border-primary bg-secondary" : "bg-card"}`}>
          <input type="radio" name={id} checked={value === alternative} aria-label={alternative === "not-sure" ? "Not sure" : "Not part of this session"} className="peer absolute inset-0 z-10 m-0 h-full min-h-11 w-full min-w-11 cursor-pointer opacity-0" onChange={() => onChange(alternative)} onClick={() => { if (value === alternative) onChange(null); }} />
          <span className="pointer-events-none absolute inset-0 rounded-md peer-focus-visible:outline-3 peer-focus-visible:outline-ring peer-focus-visible:outline-offset-3" />
          {alternative === "not-sure" ? "Not sure" : "Not part of this session"}
        </label>)}
        {value !== null && <Button variant="plain" size="icon" title="Clear answer" className="min-h-11 text-muted-foreground" onClick={() => onChange(null)} aria-label={`Clear answer: ${label}`}><RotateCcw /></Button>}
      </div>
    </div>
  </fieldset>;
}
