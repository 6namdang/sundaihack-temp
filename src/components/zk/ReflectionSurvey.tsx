import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Check, Compass, Link2, Users, HeartPulse, Sparkles, HelpingHand, UserRound, Leaf, Globe, CircleHelp, CircleMinus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStore, stripPhotos } from "@/lib/store";
import { emptyReflection, PROCESS_MEANINGS, CONNECTION_OPTIONS, CONNECTION_EXCLUSIVE, UNEXPECTED_EFFECTS, updateConnection, updateUnexpected, reflectionProgress, type Reflection } from "@/lib/reflection";
import { StepTrail } from "./Header";
import { ReflectionScale } from "./ReflectionScale";

const QUESTION_STYLES = [
  { label: "Agency", icon: Compass, colour: "--lead" }, { label: "Connection", icon: Link2, colour: "--together" },
  { label: "Belonging", icon: Users, colour: "--express" }, { label: "Aliveness", icon: HeartPulse, colour: "--sketch-green" },
  { label: "Unexpected", icon: Sparkles, colour: "--first" }, { label: "Usefulness", icon: HelpingHand, colour: "--sketch-teal" },
];
const CONNECTION_ICONS = [UserRound, Leaf, Users, Globe, Plus, CircleMinus, CircleHelp];
function QuestionBand({ index, children }: { index: number; children: React.ReactNode }) {
  const item = QUESTION_STYLES[index]; if (!item) return null; const Icon = item.icon;
  return <section id={`reflection-question-${index}`} className="reflection-question scroll-mt-6 border-t pt-5" style={{ "--question-colour": `var(${item.colour})`, borderColor: `color-mix(in oklab, var(${item.colour}) 45%, var(--border))` } as React.CSSProperties}><div className="mb-3 flex items-center gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-full" style={{ background: `color-mix(in oklab, var(${item.colour}) 30%, var(--card))` }}><Icon className="size-5" /></span><h3 className="text-xl">{item.label}</h3></div>{children}</section>;
}
function Choices({ legend, options, values, onChange }: { legend: string; options: string[]; values: string[] | null; onChange: (value: string) => void }) {
  return <fieldset><legend className="text-xl font-display">{legend}</legend><div className="mt-3 flex flex-wrap gap-2">{options.map((value, index) => { const Icon = CONNECTION_ICONS[index] ?? CircleHelp; return <label key={value} className={`relative flex min-h-11 cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm ${values?.includes(value) ? "border-primary bg-primary text-primary-foreground" : "bg-card text-foreground"}`}><input type="checkbox" className="peer absolute inset-0 z-10 m-0 h-full w-full cursor-pointer opacity-0" checked={values?.includes(value) ?? false} onChange={() => onChange(value)} /><span className="pointer-events-none absolute inset-0 rounded-md peer-focus-visible:outline-3 peer-focus-visible:outline-ring peer-focus-visible:outline-offset-3" />{values?.includes(value) && <Check className="size-4" aria-hidden="true" />}<Icon className="size-4" aria-hidden="true" />{value}</label>; })}</div></fieldset>;
}
function SingleChoice({ legend, options, value, onChange }: { legend: string; options: string[]; value: string | null; onChange: (value: string | null) => void }) {
  return <fieldset><legend className="font-medium">{legend}</legend><div className="mt-3 flex flex-wrap gap-2">{options.map((option) => <Button key={option} variant="outline" className="min-h-11" aria-pressed={value === option} onClick={() => onChange(value === option ? null : option)}>{option}</Button>)}</div></fieldset>;
}
function ShortAnswer({ label, value, onChange }: { label: string; value: string | null | undefined; onChange: (value: string | null) => void }) {
  return <label className="mt-3 block text-sm">{label}<input className="field mt-2" maxLength={500} value={value ?? ""} onChange={(event) => onChange(event.target.value || null)} /></label>;
}

export function ReflectionSurvey({ onView }: { onView: () => void }) {
  const { session, set } = useStore();
  const [answers, setAnswers] = useState(() => session?.reflection?.completed || session?.reflection?.version === 3 ? session.reflection : emptyReflection());
  if (!session) return null;
  const patch = (values: Partial<Reflection>) => setAnswers((current) => ({ ...current, ...values }));
  const connected = answers.connectionTargets?.some((target) => !CONNECTION_EXCLUSIVE.includes(target));
  const completedSteps = reflectionProgress(answers);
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
  if (answers.completed) return <section><StepTrail current={5} /><h2 className="text-4xl">Thanks for stopping to notice.</h2><p className="mt-4 text-muted-foreground">{answers.skipped ? "Reflection skipped. Your session and takeaway are still available in Past orders." : "Your reflection is saved in this browser. You can revisit it in Reflection history."}</p><div className="mt-8"><Button asChild variant="plain" className="btn-primary"><Link to="/reflections">Reflection history</Link></Button> <Button asChild variant="outline"><Link to="/idea">Open my creative journal</Link></Button></div></section>;
  return <section className="max-w-3xl"><StepTrail current={5} />
    <h2 className="text-4xl md:text-5xl">One last scoop.</h2><p className="mt-3 text-lg">Think about your making process. Answer what you like.</p>
    <div className="relative mt-6 rounded-full border border-dashed px-4 py-4"><div className="mb-3 flex items-center justify-center gap-2 text-sm"><UserRound className="size-5" />You in the loop · {completedSteps.filter(Boolean).length} of 6 answered</div><nav aria-label="Reflection questions" className="flex flex-wrap justify-center gap-3">{QUESTION_STYLES.map((item, index) => { const Icon = item.icon; return <Button key={item.label} variant="plain" size="icon" title={`${item.label}${completedSteps[index] ? " — answered" : " — optional"}`} aria-label={`Go to ${item.label}${completedSteps[index] ? ", answered" : ""}`} className="relative rounded-full border" style={{ background: `color-mix(in oklab, var(${item.colour}) 25%, var(--card))` }} onClick={() => document.getElementById(`reflection-question-${index}`)?.scrollIntoView({ block: "start", behavior: "smooth" })}><Icon />{completedSteps[index] && <Check className="absolute -right-1 -top-1 size-4 rounded-full bg-card" />}</Button>; })}</nav></div>
    <div className="mt-6 space-y-6">
      <QuestionBand index={0}><ReflectionScale label="How much agency did you feel while working with AI?" helper="Could you make your own choices and shape the direction?" value={answers.agency} meanings={PROCESS_MEANINGS.agency} onChange={(agency) => patch({ agency })} /></QuestionBand>
      <QuestionBand index={1}><Choices legend="What did you feel connected to during the process?" options={CONNECTION_OPTIONS} values={answers.connectionTargets ?? null} onChange={(value) => setAnswers((current) => updateConnection(current, value))} />
        {answers.connectionTargets?.includes("Something else") && <ShortAnswer label="Something else (optional)" value={answers.connectionOther} onChange={(connectionOther) => patch({ connectionOther })} />}
        {connected && <div className="mt-5"><ReflectionScale label="How strong did that connection feel?" value={answers.connectionStrength ?? null} meanings={PROCESS_MEANINGS.connectionStrength} onChange={(connectionStrength) => patch({ connectionStrength })} /></div>}
      </QuestionBand>
      <QuestionBand index={2}><ReflectionScale label="How much did you feel a sense of belonging during the process?" value={answers.belonging ?? null} meanings={PROCESS_MEANINGS.belonging} onChange={(belonging) => patch({ belonging })} />
        <details className="mt-3"><summary className="cursor-pointer text-sm text-muted-foreground">Add a detail (optional)</summary><ShortAnswer label="Where or with whom did you feel you belonged? (optional)" value={answers.belongingWhere} onChange={(belongingWhere) => patch({ belongingWhere, belongingAlternative: null })} />
        <div className="mt-3 flex flex-wrap gap-2">{(["not-sure", "not-part"] as const).map((value) => <Button key={value} variant="outline" className="min-h-11" aria-pressed={answers.belongingAlternative === value} onClick={() => patch({ belongingWhere: null, belongingAlternative: answers.belongingAlternative === value ? null : value })}>{value === "not-sure" ? "Not sure" : "Not part of this session"}</Button>)}</div>
        </details>
      </QuestionBand>
      <QuestionBand index={3}><ReflectionScale label="How alive did you feel while making?" helper="Whatever feeling alive means to you." value={answers.aliveness ?? null} meanings={PROCESS_MEANINGS.aliveness} onChange={(aliveness) => patch({ aliveness })} /></QuestionBand>
      <QuestionBand index={4}><SingleChoice legend="Did anything surprise you or lead you somewhere unexpected?" options={["Yes", "Maybe", "No", "Not sure"]} value={answers.unexpected ?? null} onChange={(value) => setAnswers((current) => updateUnexpected(current, value as Reflection["unexpected"]))} />
        {(answers.unexpected === "Yes" || answers.unexpected === "Maybe") && <div className="mt-4 space-y-4"><ShortAnswer label="What happened? (optional)" value={answers.unexpectedWhat} onChange={(unexpectedWhat) => patch({ unexpectedWhat })} /><SingleChoice legend="How did it affect your process?" options={UNEXPECTED_EFFECTS} value={answers.unexpectedEffect ?? null} onChange={(unexpectedEffect) => patch({ unexpectedEffect })} /></div>}
      </QuestionBand>
      <QuestionBand index={5}><ReflectionScale label="How helpful was Zikelato for your creative process?" value={answers.usefulness ?? null} meanings={PROCESS_MEANINGS.usefulness} onChange={(usefulness) => patch({ usefulness })} /><details className="mt-3"><summary className="cursor-pointer text-sm text-muted-foreground">Add a detail (optional)</summary><ShortAnswer label="What helped, or what would you change? (optional)" value={answers.usefulnessComment} onChange={(usefulnessComment) => patch({ usefulnessComment })} /></details></QuestionBand>
      <p className="border-t pt-5 text-sm text-muted-foreground">Your answers are saved in this browser. Optional AI search in Reflection history asks permission before sending answers for matching. Your session and takeaway are available whether you answer or skip.</p>
    </div>
    <div className="mt-8 flex flex-wrap gap-3"><Button variant="plain" className="btn-primary" onClick={() => finish(false)}>Finish</Button><Button variant="plain" className="btn-ghost" onClick={() => finish(true)}>Skip reflection</Button><Button variant="plain" className="text-primary underline underline-offset-4" onClick={onView}>View my session</Button></div>
  </section>;
}