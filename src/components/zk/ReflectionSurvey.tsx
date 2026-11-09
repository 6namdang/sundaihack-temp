import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStore, stripPhotos } from "@/lib/store";
import { emptyReflection, encounteredMethods, toggleChoice, INVOLVEMENT_MEANINGS, CONNECTION_MEANINGS } from "@/lib/reflection";
import { StepTrail } from "./Header";
import { ReflectionScale } from "./ReflectionScale";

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
  const [answers, setAnswers] = useState(() => session?.reflection?.version === 2 ? session.reflection : emptyReflection());
  if (!session) return null;
  const finish = (skip: boolean) => {
    const result = skip ? { ...emptyReflection(), completed: true, skipped: true } : { ...answers, completed: true, skipped: false };
    setAnswers(result);
    set((s) => {
      if (!s.session) return s;
      const session = { ...s.session, reflection: result };
      const savedSession = stripPhotos(session);
      if (!savedSession) return s;
      return { ...s, session, past: [{ order: s.order, session: savedSession, savedAt: Date.now(), finished: session.status === "done" }, ...s.past.filter((entry) => entry.session.id !== session.id)] };
    });
  };
  if (answers.completed) return <section><StepTrail current={5} /><h2 className="text-4xl">Thanks for stopping to notice.</h2><p className="mt-4 text-muted-foreground">{answers.skipped ? "Reflection skipped. Your session and takeaway are still available." : "Your reflection is saved in this browser. You can revisit it in Reflection history."}</p><div className="mt-8 flex flex-wrap gap-3"><Button variant="plain" className="btn-primary" onClick={onView}>View my session</Button><Button variant="plain" className="btn-ghost" onClick={onView}>My takeaway</Button><Button asChild variant="plain" className="btn-ghost"><Link to="/reflections">Reflection history</Link></Button></div></section>;
  return <section className="max-w-3xl"><StepTrail current={5} />
    <h2 className="text-4xl md:text-5xl">One last scoop.</h2><p className="mt-3 text-lg">Answer what you like. Leave anything blank.</p>
    <div className="mt-8 space-y-8">
      <fieldset><legend className="text-xl font-display">During this session…</legend><div className="mt-4 space-y-6">
        {([['presence', 'I felt present in what I was doing.'], ['meaning', 'What I explored mattered to me.'], ['agency', 'I could make choices that shaped the process.']] as const).map(([key, label]) => <ReflectionScale key={key} label={label} value={answers[key] ?? null} meanings={INVOLVEMENT_MEANINGS} onChange={(value) => setAnswers((a) => ({ ...a, [key]: value }))} />)}
      </div></fieldset>
      <fieldset><legend className="text-xl font-display">Compared with before this session, how connected do you feel to…</legend><div className="mt-4 space-y-6">{([['myself', 'Myself, my feelings, or what matters to me'], ['people', 'Other people or a community'], ['world', 'The world around me, including places, nature, or materials']] as const).map(([key, label]) => <ReflectionScale key={key} label={label} value={answers.connection[key]} meanings={CONNECTION_MEANINGS} connection onChange={(value) => setAnswers((a) => ({ ...a, connection: { ...a.connection, [key]: value } }))} />)}</div></fieldset>
      <Choices legend="What helped your process?" options={[...encounteredMethods(session), "Something else", "Nothing stood out", "Not sure"]} values={answers.helped} other={answers.helpedOther} onOther={(helpedOther) => setAnswers((a) => ({ ...a, helpedOther }))} onChange={(v) => setAnswers((a) => { const helped = toggleChoice(a.helped, v, ["Nothing stood out", "Not sure"]); return { ...a, helped, helpedOther: helped?.includes("Something else") ? a.helpedOther : null }; })} />
      <Choices legend="What got in the way?" options={["Questions felt too abstract", "Too many questions", "AI took over", "Suggestions did not fit", "The next step was unclear", "Technical problems", "Nothing got in the way", "Something else"]} values={answers.barriers} other={answers.barriersOther} onOther={(barriersOther) => setAnswers((a) => ({ ...a, barriersOther }))} onChange={(v) => setAnswers((a) => { const barriers = toggleChoice(a.barriers, v, ["Nothing got in the way"]); return { ...a, barriers, barriersOther: barriers?.includes("Something else") ? a.barriersOther : null }; })} />
      <details><summary className="cursor-pointer font-medium">Anything else?</summary><label className="mt-3 block text-sm">Optional comment<textarea className="field mt-2" rows={2} maxLength={500} placeholder="Something to keep, change, or try next time…" value={answers.comment ?? ""} onChange={(e) => setAnswers((a) => ({ ...a, comment: e.target.value || null }))} /></label></details>
      <p className="border-t pt-5 text-sm text-muted-foreground">Your answers stay in this browser. Feedback sharing is not connected. Your session and takeaway are available whether you answer or skip.</p>
    </div>
    <div className="mt-8 flex flex-wrap gap-3"><Button variant="plain" className="btn-primary" onClick={() => finish(false)}>Finish</Button><Button variant="plain" className="btn-ghost" onClick={() => finish(true)}>Skip reflection</Button><Button variant="plain" className="text-primary underline underline-offset-4" onClick={onView}>View my session</Button></div>
  </section>;
}