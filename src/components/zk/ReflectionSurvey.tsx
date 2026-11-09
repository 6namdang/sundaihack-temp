import { useState } from "react";
import { Check, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import { emptyReflection, encounteredMethods, toggleChoice, type Rating } from "@/lib/reflection";
import { StepTrail } from "./Header";

function Scale({ label, value, onChange, low, high, alternative }: { label: string; value: Rating | null; onChange: (v: Rating | null) => void; low: string; high: string; alternative: "not-sure" | "not-part" }) {
  return <fieldset className="min-w-0">
    <legend className="font-medium">{label}</legend>
    <div className="mt-3 flex flex-wrap items-center gap-2">
      {([1, 2, 3, 4, 5, alternative] as const).map((v) => <label key={v} className={`relative flex min-h-12 cursor-pointer items-center justify-center gap-1 rounded-md text-sm ${typeof v === "number" ? "h-12 w-12 shrink-0 text-primary" : `border px-3 py-2 ${value === v ? "border-primary bg-primary text-primary-foreground" : "bg-card text-foreground"}`}`}>
        <input type="radio" className="peer absolute inset-0 z-10 m-0 h-full w-full cursor-pointer opacity-0" name={label} checked={value === v} aria-label={typeof v === "number" ? `${v}${v === 1 ? ` — ${low}` : v === 5 ? ` — ${high}` : ""}` : v === "not-sure" ? "Not sure" : "Not part of this session"}
          onClick={() => { if (value === v) onChange(null); }} onChange={() => { if (value !== v) onChange(v); }} onKeyDown={(e) => { if (e.key === " " && value === v) { e.preventDefault(); onChange(null); } }} />
        <span className="pointer-events-none absolute inset-0 rounded-md peer-focus-visible:outline-3 peer-focus-visible:outline-ring peer-focus-visible:outline-offset-3" />
        {typeof v === "number" ? <Star className={`size-10 ${typeof value === "number" && v <= value ? "fill-primary" : "fill-transparent"}`} strokeWidth={value === v ? 2.5 : 1.5} aria-hidden="true" /> : <>{value === v && <Check className="size-3" aria-hidden="true" />}{v === "not-sure" ? "Not sure" : "Not part of this session"}</>}
      </label>)}
    </div>
    <p className="mt-2 text-sm text-muted-foreground">1 star: {low} · 5 stars: {high}</p>
  </fieldset>;
}

function Choices({ legend, options, values, onChange, other, onOther }: { legend: string; options: string[]; values: string[] | null; onChange: (v: string) => void; other: string | null; onOther: (v: string | null) => void }) {
  return <fieldset><legend className="text-xl font-display">{legend}</legend>
    <div className="mt-3 flex flex-wrap gap-2">{options.map((v) => <label key={v} className={`relative flex min-h-11 cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm ${values?.includes(v) ? "border-primary bg-primary text-primary-foreground" : "bg-card text-foreground"}`}>
      <input type="checkbox" className="peer absolute inset-0 z-10 m-0 h-full w-full cursor-pointer opacity-0" checked={values?.includes(v) ?? false} onChange={() => onChange(v)} />
      <span className="pointer-events-none absolute inset-0 rounded-md peer-focus-visible:outline-3 peer-focus-visible:outline-ring peer-focus-visible:outline-offset-3" />
      {values?.includes(v) && <Check className="size-4" aria-hidden="true" />}{v}
    </label>)}</div>
    {values?.includes("Something else") && <label className="mt-3 block text-sm">Something else — {legend.toLowerCase()}<input className="field mt-2" maxLength={300} value={other ?? ""} onChange={(e) => onOther(e.target.value || null)} /></label>}
  </fieldset>;
}

export function ReflectionSurvey({ onView }: { onView: () => void }) {
  const { session, set } = useStore();
  const [answers, setAnswers] = useState(() => session?.reflection ?? emptyReflection());
  if (!session) return null;
  const finish = (skip: boolean) => {
    const result = skip ? { ...emptyReflection(), completed: true, skipped: true } : { ...answers, completed: true, skipped: false };
    setAnswers(result);
    set((s) => s.session ? { ...s, session: { ...s.session, reflection: result } } : s);
  };
  if (answers.completed) return <section><StepTrail current={5} /><h2 className="text-4xl">Thanks for stopping to notice.</h2><div className="mt-8 flex flex-wrap gap-3"><Button variant="plain" className="btn-primary" onClick={onView}>View my session</Button><Button variant="plain" className="btn-ghost" onClick={onView}>My takeaway</Button></div></section>;
  return <section className="max-w-3xl"><StepTrail current={5} />
    <h2 className="text-4xl md:text-5xl">One last scoop.</h2><p className="mt-3 text-lg">Answer what you like. Leave anything blank.</p>
    <div className="mt-8 space-y-8">
      <Scale label="Did this feel like your own process?" value={answers.agency} low="AI steered it" high="I shaped it" alternative="not-sure" onChange={(agency) => setAnswers((a) => ({ ...a, agency }))} />
      <fieldset><legend className="text-xl font-display">How connected did you feel?</legend><div className="mt-4 space-y-6">{([['myself', 'To myself'], ['people', 'To other people'], ['world', 'To the world around me']] as const).map(([key, label]) => <Scale key={key} label={label} value={answers.connection[key]} low="Not at all" high="Very connected" alternative="not-part" onChange={(v) => setAnswers((a) => ({ ...a, connection: { ...a.connection, [key]: v } }))} />)}</div></fieldset>
      <Choices legend="What helped your process?" options={[...encounteredMethods(session), "Something else", "Nothing stood out", "Not sure"]} values={answers.helped} other={answers.helpedOther} onOther={(helpedOther) => setAnswers((a) => ({ ...a, helpedOther }))} onChange={(v) => setAnswers((a) => { const helped = toggleChoice(a.helped, v, ["Nothing stood out", "Not sure"]); return { ...a, helped, helpedOther: helped?.includes("Something else") ? a.helpedOther : null }; })} />
      <Choices legend="What got in the way?" options={["Questions felt too abstract", "Too many questions", "AI took over", "Suggestions did not fit", "The next step was unclear", "Technical problems", "Nothing got in the way", "Something else"]} values={answers.barriers} other={answers.barriersOther} onOther={(barriersOther) => setAnswers((a) => ({ ...a, barriersOther }))} onChange={(v) => setAnswers((a) => { const barriers = toggleChoice(a.barriers, v, ["Nothing got in the way"]); return { ...a, barriers, barriersOther: barriers?.includes("Something else") ? a.barriersOther : null }; })} />
      <details><summary className="cursor-pointer font-medium">Anything else?</summary><label className="mt-3 block text-sm">Optional comment<textarea className="field mt-2" rows={2} maxLength={500} placeholder="Something to keep, change, or try next time…" value={answers.comment ?? ""} onChange={(e) => setAnswers((a) => ({ ...a, comment: e.target.value || null }))} /></label></details>
      <div className="border-t pt-5"><label className="flex items-start gap-3"><input className="mt-1 accent-primary" type="checkbox" checked={answers.sharePermission} onChange={(e) => setAnswers((a) => ({ ...a, sharePermission: e.target.checked }))} aria-describedby="sharing-note" /><span>Share these answers to help improve Zikelato.</span></label><p id="sharing-note" className="mt-2 text-sm text-muted-foreground">Answers and this permission stay with your session in this browser only. Feedback sharing is not connected, so nothing is sent to Zikelato or an AI model. Your session and takeaway are available either way.</p></div>
    </div>
    <div className="mt-8 flex flex-wrap gap-3"><Button variant="plain" className="btn-primary" onClick={() => finish(false)}>Finish</Button><Button variant="plain" className="btn-ghost" onClick={() => finish(true)}>Skip reflection</Button><Button variant="plain" className="text-primary underline underline-offset-4" onClick={onView}>View my session</Button></div>
  </section>;
}