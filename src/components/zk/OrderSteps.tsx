import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, CircleHelp, Compass, Lightbulb, Pencil, X } from "lucide-react";
import { useStore } from "@/lib/store";
import {
  AI_MODES, CUPS, CUP_AI, FLAVORS, FLAVOR_IDS, HELP_QUESTIONS, INTENTS, WHY, addFlavor, flavorPercentages,  recommend, tastePreview,
  type CupSize, type FlavorId,
} from "@/lib/zikelato";
import { GelatoCup, Tub } from "./GelatoCup";
import { StepTrail } from "./Header";
import { Button } from "@/components/ui/button";
import { IdeaMediaInput } from "./IdeaMediaInput";
import { useEffect } from "react";
import { ContextFields } from "./ContextFields";
import { ProgressTrail } from "./ProgressTrail";
import { splitContext, withContext } from "@/lib/idea-context";
import { markTest, startTest } from "@/lib/test-log";
import { UnstuckAsk } from "./UnstuckNote";

function StepLine({ children }: { children: string }) {
  return <p className="mt-3 max-w-xl text-base font-medium">{children}</p>;
}

/** One line icon per starting point, so the three choices are recognisable at a glance. */
const INTENT_ICONS = { idea: Lightbulb, stuck: CircleHelp, exploring: Compass } as const;

/** Each starting point carries its own Zikelato logo colour. */
const INTENT_COLORS = {
  idea: { bg: "bg-intent-idea-soft", border: "border-intent-idea", icon: "text-intent-idea", outline: "outline-intent-idea" },
  stuck: { bg: "bg-intent-stuck-soft", border: "border-intent-stuck", icon: "text-intent-stuck", outline: "outline-intent-stuck" },
  exploring: { bg: "bg-intent-exploring-soft", border: "border-intent-exploring", icon: "text-intent-exploring", outline: "outline-intent-exploring" },
} as const;

function Nav({ back, next, nextLabel = "Continue", disabled }: { back?: () => void; next: () => void; nextLabel?: string; disabled?: boolean }) {
  return (
    <div className="mt-12 flex items-center justify-between gap-3">
      {back ? <Button variant="plain" className="btn-ghost" onClick={back}><ArrowLeft /> Back</Button> : <span />}
      <Button variant="plain" className="btn-primary" onClick={next} disabled={disabled}>{nextLabel} <ArrowRight className="size-4" /></Button>
    </div>
  );
}

export function Arrive() {
  const { order, set, go, session } = useStore();
  const { base, ctx } = splitContext(order.idea);
  useEffect(() => { startTest("full"); }, []);
  const setIdea = (b: string, c = ctx) => {
    if (b.trim()) markTest("idea_entered");
    set((s) => ({ ...s, order: { ...s.order, idea: withContext(b, c) } }));
  };
  return (
    <section>
      <StepTrail current={0} />
      <p className="eyebrow">Welcome in</p>
      <h1 className="mt-3 text-5xl leading-[1.05] md:text-7xl">What brings <span className="text-primary">you in?</span></h1>
      <StepLine>This step: tell us what you are working on, so the session starts from your idea.</StepLine>
      <p className="mt-6 max-w-xl text-lg text-muted-foreground">A makerspace that feels like a gelato shop. Bring an idea, a question, or nothing at all — no account needed.</p>
      <fieldset className="mt-8">
        <legend className="sr-only">Choose one</legend>
        <div className="flex flex-wrap gap-2">
          {INTENTS.map((i) => {
            const on = order.intent === i.id;
            const Icon = INTENT_ICONS[i.id];
            const c = INTENT_COLORS[i.id];
            return (
              <Button variant="plain" key={i.id} aria-pressed={on} onClick={() => set((s) => ({ ...s, order: { ...s.order, intent: on ? null : i.id } }))}
                className={`chip inline-flex min-h-11 items-center gap-2 px-4 py-2 text-sm ${c.bg} ${c.border} ${on ? `outline-2 outline-offset-2 ${c.outline}` : ""}`}>
                <Icon className={`size-4 shrink-0 ${c.icon}`} strokeWidth={1.75} aria-hidden="true" />{i.label}
                {on && <Check className={`size-3.5 ${c.icon}`} aria-hidden="true" />}
              </Button>
            );
          })}
        </div>
      </fieldset>
      <div className="mt-8 max-w-2xl">
        <label htmlFor="idea" className="text-sm text-muted-foreground">Your idea (optional)</label>
        <textarea id="idea" rows={3} className="field mt-2 resize-none" placeholder="e.g. a neighbourhood tool library, a zine about my grandmother’s recipes…"
          value={base} onChange={(e) => setIdea(e.target.value)} />
        <ContextFields value={ctx} onChange={(c) => setIdea(base, c)} />
        <IdeaMediaInput />
        <UnstuckAsk interest={base} />
      </div>
      {session && session.status !== "done" && (
        <p className="mt-8 text-sm text-muted-foreground">
          You have a session in progress. <Button variant="plain" className="underline underline-offset-4" onClick={() => go("create")}>Return to it</Button>
        </p>
      )}
      <Nav next={() => go("flavors")} nextLabel="Choose your flavors" />
    </section>
  );
}

export function ChooseCup() {
  const { order, set, go } = useStore();
  const pick = (c: CupSize) => { markTest("level_chosen"); set((s) => ({ ...s, order: { ...s.order, cup: c, ai: CUP_AI[c], flavors: s.order.flavors } })); };
  return (
    <section>
      <ProgressTrail current={2} />
      <StepTrail current={2} />
      <p className="eyebrow">Cup · how much AI helps</p>
      <h2 className="mt-3 text-4xl md:text-5xl">How much AI do you want <em className="text-primary">with you?</em></h2>
      <StepLine>This step: choose how much the AI helps you during the session.</StepLine>
      <p className="mt-4 max-w-xl text-muted-foreground">Your cup is the amount of AI in the conversation — and how long you stay. Your flavor mix stays the same in every cup.</p>
      <div role="radiogroup" aria-label="Cup · how much AI helps" className="mt-10 grid gap-4 sm:grid-cols-3">
        {(Object.keys(CUPS) as CupSize[]).map((c, i) => {
          const m = CUP_AI[c];
          const col = AI_MODES[m];
          const on = order.cup === c && order.ai === m;
          return (
            <Button variant="plain" key={c} role="radio" aria-checked={on} onClick={() => pick(c)}
              className={`card-soft flex flex-col items-center p-6 text-center transition ${col.bg} ${col.border} ${on ? `outline-2 outline-offset-2 ${col.outline} shadow-soft` : ""}`}>
              <div className="flex h-44 items-end"><GelatoCup flavors={order.flavors} capacity={Math.max(order.flavors.length, 1)} size={90 + i * 35} label={`${CUPS[c].label} cup`} tint={col.fill} /></div>
              <h3 className="mt-4 text-2xl">{CUPS[c].label}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{CUPS[c].blurb}</p>
              <div className="mt-4 w-full" aria-hidden="true">
                <div className="flex gap-1">
                  {[1, 2, 3].map((n) => (
                    <span key={n} className={`h-2 flex-1 rounded-full ${n <= col.level ? col.dot : "bg-muted-foreground/20"}`} />
                  ))}
                </div>
              </div>
              <p className="mt-3 text-xs text-muted-foreground">{CUPS[c].activities} short activities</p>
              <span className={`mt-4 inline-flex items-center gap-1.5 rounded-full border bg-card px-3 py-1 text-xs font-medium ${col.border}`}>
                <span className={`h-2 w-2 rounded-full ${col.dot}`} />{col.label} · {col.amount}
              </span>
              <p className="mt-2 text-sm font-medium">{col.oneLine}</p>
            </Button>
          );
        })}
      </div>
      <Nav back={() => go("flavors")} next={() => go("review")} nextLabel="Review order" disabled={!order.cup || !order.ai} />
    </section>
  );
}

function HelpMeChoose({ onPick, onClose }: { onPick: (f: FlavorId) => void; onClose: () => void }) {
  const [answers, setAnswers] = useState<FlavorId[]>([]);
  const done = answers.length >= HELP_QUESTIONS.length;
  const rec = done ? recommend(answers) : null;
  return (
    <div className="card-soft mt-6 p-6" role="region" aria-label="Help me choose">
      <div className="flex items-start justify-between">
        <p className="eyebrow">Help me choose</p>
        <Button variant="plain" onClick={onClose} aria-label="Close helper" className="rounded-full p-1 hover:bg-secondary"><X className="size-4" /></Button>
      </div>
      {!done ? (
        <>
          <h3 className="mt-3 text-xl">{HELP_QUESTIONS[answers.length]?.q}</h3>
          <div className="mt-4 flex flex-wrap gap-2">
            {HELP_QUESTIONS[answers.length]?.options.map((o) => (
              <Button variant="plain" key={o.label} className="chip px-4 py-2 text-sm" onClick={() => setAnswers([...answers, o.f])}>{o.label}</Button>
            ))}
          </div>
        </>
      ) : rec && (
        <>
          <h3 className="mt-3 text-xl">Maybe try <span className="text-primary">{FLAVORS[rec].label}</span> today.</h3>
          <p className="mt-2 text-muted-foreground">{WHY[rec]} It’s only a suggestion — pick whatever you like.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="plain" className="btn-primary" onClick={() => onPick(rec)}>Add {FLAVORS[rec].label}</Button>
            <Button variant="plain" className="btn-ghost" onClick={() => setAnswers([])}>Start over</Button>
            <Button variant="plain" className="btn-ghost" onClick={onClose}>I’ll choose myself</Button>
          </div>
        </>
      )}
    </div>
  );
}

export function ChooseFlavors() {
  const { order, set, go, returnToCreate, startSession } = useStore();
  const [tasting, setTasting] = useState<FlavorId | null>(null);
  const [help, setHelp] = useState(false);
  const max = 4;
  const mix = flavorPercentages(order.flavors.length ? order.flavors : FLAVOR_IDS);
  const full = order.flavors.length >= max;
  const add = (f: FlavorId) => { markTest("flavor_chosen"); set((s) => ({ ...s, order: { ...s.order, flavors: addFlavor(s.order.flavors, f, null) } })); };
  const remove = (f: FlavorId) => set((s) => ({ ...s, order: { ...s.order, flavors: s.order.flavors.filter((x) => x !== f) } }));

  return (
    <section>
      <ProgressTrail current={1} />
      <StepTrail current={1} />
      <p className="eyebrow">Try and decide</p>
      <h2 className="mt-3 text-4xl md:text-5xl">Pick your <em className="text-primary">flavors.</em></h2>
      <StepLine>This step: pick the ways you want to work on your idea.</StepLine>
      <p className="mt-4 max-w-xl text-muted-foreground">Each flavor is a different kind of help from the guide. Start with four equal flavors: 25% each. Choose the ones you want; your selected mix shares 100% equally.</p>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_260px]">
        <div>
          <div className="grid gap-4 sm:grid-cols-2">
            {FLAVOR_IDS.map((f) => {
              const inCup = order.flavors.includes(f);
              return (
                <article key={f} className={`card-soft overflow-hidden ${inCup ? "border-primary" : ""}`}>
                  <div className={`${FLAVORS[f].bg} flex justify-center pt-6`}><Tub flavor={f} /></div>
                  <div className="p-5">
                    <h3 className="text-2xl">{FLAVORS[f].label}</h3>
                    <p className="mt-1 text-sm font-medium">{FLAVORS[f].tagline}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{FLAVORS[f].detail}</p>
                    <p className="mt-2 text-xs text-muted-foreground">{mix.find((part) => part.flavor === f)?.percent ?? 0}% of your mix</p>
                    {tasting === f && (
                      <p className="mt-4 rounded-2xl bg-secondary p-4 text-sm" aria-live="polite">
                        <span className="eyebrow block">Example</span>{tastePreview(f, order.idea)}
                      </p>
                    )}
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Button variant="plain" className="btn-ghost" aria-expanded={tasting === f} onClick={() => setTasting(tasting === f ? null : f)}>{tasting === f ? "Hide example" : "Example"}</Button>
                      {inCup ? (
                        <Button variant="plain" className="btn-ghost" onClick={() => remove(f)}><X className="size-3.5" /> Remove</Button>
                      ) : (
                        <Button variant="plain" className="btn-primary px-4 py-2 text-sm" disabled={full} onClick={() => add(f)} title={full ? "Your cup is full — remove a flavor to swap" : undefined}>Choose flavor</Button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
          {!help ? (
            <Button variant="plain" className="mt-6 text-sm text-primary underline underline-offset-4" onClick={() => setHelp(true)}>Not sure? Help me choose</Button>
          ) : (
            <HelpMeChoose onClose={() => setHelp(false)} onPick={(f) => { if (!order.flavors.includes(f) && full) order.flavors.at(-1) && remove(order.flavors.at(-1) as FlavorId); add(f); setHelp(false); }} />
          )}
        </div>

        <aside className="card-soft h-fit p-6 text-center lg:sticky lg:top-6" aria-label="Your flavor mix">
          <p className="eyebrow">Your flavor mix</p>
          <div className="mt-3 flex justify-center"><GelatoCup flavors={order.flavors} capacity={Math.max(order.flavors.length, 1)} size={150} /></div>
          <ul className="mt-4 space-y-2 text-left">
            {order.flavors.map((f) => (
              <li key={f} className="flex items-center justify-between rounded-full border px-3 py-1.5 text-sm">
                <span className="flex items-center gap-2"><span className={`h-2.5 w-2.5 rounded-full ${FLAVORS[f].dot}`} />{FLAVORS[f].label} · {mix.find((part) => part.flavor === f)?.percent}%</span>
                <Button variant="plain" onClick={() => remove(f)} aria-label={`Remove ${FLAVORS[f].label}`} className="rounded-full p-1 hover:bg-secondary"><X className="size-3.5" /></Button>
              </li>
            ))}
            {order.flavors.length === 0 && <li className="text-center text-sm text-muted-foreground">Choose at least one flavor.</li>}
          </ul>
          <p className="mt-3 text-xs text-muted-foreground">{order.flavors.length ? "100% total" : "Four flavors · 25% each to start"}</p>
        </aside>
      </div>
      <Nav back={() => go(returnToCreate ? "create" : "arrive")} next={() => (returnToCreate ? startSession() : go("cup"))}
        nextLabel={returnToCreate ? "Back to creating" : "Choose your cup"} disabled={!order.flavors.length} />
    </section>
  );
}

export function Review() {
  const { order, go, startSession } = useStore();
  const helpDescription = order.ai === "lead"
    ? "You start with your own ideas. Zikelato gives you a question to think about."
    : order.ai === "together"
      ? "You share your ideas. Zikelato gives you questions and suggestions to explore."
      : "Zikelato offers a starting suggestion. You decide what to keep, change, or ignore.";
  const rows: { label: string; value: string; hint: string; edit: () => void }[] = [
    { label: "Your starting point", value: order.idea.trim() || (order.intent ? INTENTS.find((i) => i.id === order.intent)?.label : null) || "Just exploring", hint: "This is what you’ll explore. You don’t need a finished idea.", edit: () => go("arrive") },
    { label: "Your session length", value: order.cup ? `${CUPS[order.cup].label} cup · ${CUPS[order.cup].activities} short activities` : "—", hint: "The cup stands for how many activities you’ll try, not how many flavors you can choose.", edit: () => go("cup") },
    { label: "Your ways to explore", value: flavorPercentages(order.flavors).map(({ flavor, percent }) => `${FLAVORS[flavor].label} ${percent}%`).join(", ") || "—", hint: "Flavors are different ways to work on your idea. Each chosen flavor gets an equal share of your mix. These percentages are not scores.", edit: () => go("flavors") },
    { label: "Cup · how much AI helps", value: order.ai ? AI_MODES[order.ai].label : "—", hint: helpDescription, edit: () => go("cup") },
  ];
  return (
    <section>
      <ProgressTrail current={3} />
      <StepTrail current={3} />
      <p className="eyebrow">Review your session</p>
      <h2 className="mt-3 text-4xl md:text-5xl">Your <em className="text-primary">session plan.</em></h2>
      <StepLine>This step: check your choices before the session starts.</StepLine>
      <p className="mt-4 max-w-2xl text-muted-foreground">Here’s what you’ve chosen for your creative session. There’s no ice cream to buy — cups and flavors represent your activities.</p>
      <div className="card-soft mt-10 max-w-2xl border-dashed p-6 sm:p-8">
        <div className="flex items-center gap-4 border-b border-dashed pb-5">
          <GelatoCup flavors={order.flavors} capacity={Math.max(order.flavors.length, 1)} size={70} />
          <div><p className="eyebrow">Zikelato · your session</p><p className="font-display text-2xl">{order.flavors.length} way{order.flavors.length === 1 ? "" : "s"} to explore</p></div>
        </div>
        <dl className="divide-y divide-dashed">
          {rows.map((r) => (
            <div key={r.label} className="flex items-start justify-between gap-4 py-4">
              <div className="min-w-0 border-l-4 pl-4" style={{ borderColor: r.label === "Your starting point" ? "var(--primary)" : r.label === "Your ways to explore" ? `var(--${order.flavors[0] ?? "tinker"})` : order.ai ? `var(--${order.ai})` : "var(--border)" }}><dt className="eyebrow">{r.label}</dt><dd className="mt-1 font-display text-lg font-semibold">{r.value}<p className="mt-2 font-sans text-[0.95rem] leading-relaxed font-normal text-muted-foreground">{r.hint}</p>{r.label === "Your ways to explore" && <ul className="mt-3 space-y-2 font-sans text-[0.95rem] leading-relaxed font-normal">{order.flavors.map((flavor) => <li key={flavor} className="flex items-center gap-2"><span aria-hidden="true" className="inline-block size-3 shrink-0 rounded-full" style={{ background: `var(--${flavor})` }} /><span className="font-medium">{FLAVORS[flavor].label}:</span> {FLAVORS[flavor].tagline}</li>)}</ul>}</dd></div>
              <Button variant="plain" onClick={r.edit} className="rounded-full p-2 hover:bg-secondary" aria-label={`Edit ${r.label}`}><Pencil className="size-4" /></Button>
            </div>
          ))}
        </dl>
      </div>
      <p className="mt-6 max-w-2xl text-muted-foreground">Next, you’ll explore one short question at a time. After each answer, the guide asks what step you are in and offers a small sourced try. It does not hand you the finished answer.</p>
      <Nav back={() => go("cup")} next={() => { markTest("create_clicked"); startSession(); }} nextLabel="Start my session" disabled={!order.cup || !order.ai || !order.flavors.length} />
    </section>
  );
}
