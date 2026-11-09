import { useId } from "react";
import { Button } from "@/components/ui/button";
import type { Rating } from "@/lib/reflection";

export function ReflectionScale({ label, value, onChange, meanings, connection = false }: {
  label: string;
  value: Rating | null;
  onChange: (value: Rating | null) => void;
  meanings: readonly [string, string, string, string, string];
  connection?: boolean;
}) {
  const id = useId();
  const selectedMeaning = typeof value === "number" ? `${value} of 5 · ${meanings[value - 1]}` : value === "not-sure" ? "Not sure" : value === "not-part" ? "Not part of this session" : "No answer selected";
  return <fieldset className="min-w-0">
    <legend id={`${id}-label`} className="font-medium">{label}</legend>
    <div role="radiogroup" aria-labelledby={`${id}-label`} aria-describedby={`${id}-endpoints ${id}-value`}>
      <div className="mt-3 grid grid-cols-5 overflow-hidden rounded-full border bg-card">
        {([1, 2, 3, 4, 5] as const).map((rating) => <label key={rating} className={`relative flex min-h-12 cursor-pointer items-center justify-center border-l px-1 text-center text-xs leading-tight first:border-l-0 sm:text-sm ${typeof value === "number" && rating <= value ? "bg-primary text-primary-foreground" : ""}`}>
          <input type="radio" name={id} checked={value === rating} aria-label={`${rating} of 5, ${meanings[rating - 1]}`} className="peer absolute inset-0 z-10 m-0 h-full w-full cursor-pointer opacity-0"
            onChange={() => onChange(rating)}
            onClick={() => { if (value === rating) onChange(null); }}
            onKeyDown={(event) => { if (event.key === " " && value === rating) { event.preventDefault(); onChange(null); } }} />
          <span className="pointer-events-none absolute inset-0 peer-focus-visible:outline-3 peer-focus-visible:outline-ring peer-focus-visible:-outline-offset-3" />
          <span aria-hidden="true">{meanings[rating - 1]}</span>
        </label>)}
      </div>
      <p id={`${id}-endpoints`} className="sr-only">From {meanings[0]} to {meanings[4]}</p>
      <p id={`${id}-value`} role="status" className="sr-only">{selectedMeaning}</p>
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