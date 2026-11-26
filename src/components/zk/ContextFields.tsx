import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { IdeaContext } from "@/lib/idea-context";

const FIELDS: { key: keyof IdeaContext; label: string; ph: string }[] = [
  { key: "for", label: "Who is it for?", ph: "my students, a client, just me" },
  { key: "medium", label: "What will you make it with?", ph: "paper, Figma, a workshop" },
  { key: "limit", label: "Any limit?", ph: "30 minutes, no budget" },
];

export function ContextFields({ value, onChange }: { value: IdeaContext; onChange: (c: IdeaContext) => void }) {
  const [open, setOpen] = useState(Boolean(value.for || value.medium || value.limit));
  return (
    <div className="mt-3">
      <button type="button" aria-expanded={open} aria-controls="idea-context" onClick={() => setOpen(!open)}
        className="inline-flex min-h-11 items-center gap-1 rounded-full text-sm text-primary underline underline-offset-4">
        + Add context (optional) <ChevronDown className={`size-4 transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>
      {open && (
        <div id="idea-context" className="mt-2 grid gap-3 sm:grid-cols-3">
          {FIELDS.map((f) => (
            <div key={f.key}>
              <label htmlFor={`ctx-${f.key}`} className="text-sm text-muted-foreground">{f.label}</label>
              <input id={`ctx-${f.key}`} type="text" className="field mt-1" placeholder={`e.g. ${f.ph}`} maxLength={80}
                value={value[f.key]} onChange={(e) => onChange({ ...value, [f.key]: e.target.value })} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
