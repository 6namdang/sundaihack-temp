import { useEffect, useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { useStore } from "@/lib/store";
import { AI_CUP, AI_MODES, FLAVORS, type AiMode, type FlavorId } from "@/lib/zikelato";
import { QUICK_CHOICES, QUICK_DEFAULT_AI, QUICK_IDEA_MAX } from "@/lib/quick-start";
import { splitContext, withContext } from "@/lib/idea-context";
import { markTest, startTest } from "@/lib/test-log";
import { Button } from "@/components/ui/button";
import { ContextFields } from "./ContextFields";
import { ProgressTrail } from "./ProgressTrail";
import { UnstuckAsk } from "./UnstuckNote";

export function QuickStart() {
  const { order, set, startSession } = useStore();
  const { base, ctx } = splitContext(order.idea);
  const [choice, setChoice] = useState<FlavorId | null>(order.flavors.length === 1 ? order.flavors[0]! : null);
  const [ai, setAi] = useState<AiMode>(order.ai ?? QUICK_DEFAULT_AI);
  const [showLevels, setShowLevels] = useState(false);
  useEffect(() => { startTest("quick"); }, []);

  const setIdea = (b: string, c = ctx) => {
    if (b.trim()) markTest("idea_entered");
    set((s) => ({ ...s, order: { ...s.order, idea: withContext(b.slice(0, QUICK_IDEA_MAX), c) } }));
  };
  const go = () => {
    if (!choice) return;
    markTest("create_clicked");
    set((s) => ({ ...s, returnToCreate: false, order: { ...s.order, intent: null, flavors: [choice], ai, cup: AI_CUP[ai] } }));
    startSession();
  };

  return (
    <section>
      <ProgressTrail current={choice ? 1 : 0} quick />
      <p className="eyebrow">Quick start</p>
      <h1 className="mt-3 text-4xl leading-[1.05] md:text-6xl">Get a <span className="text-primary">next step.</span></h1>
      <p className="mt-3 max-w-xl text-muted-foreground">Write one line, pick how you want help, and get one small next step.</p>
      <div className="mt-8 max-w-2xl">
        <label htmlFor="quick-idea" className="font-medium">What are you working on, or where are you stuck?</label>
        <textarea id="quick-idea" rows={2} maxLength={QUICK_IDEA_MAX} className="field mt-2 resize-none" placeholder="A workshop that helps strangers connect"
          aria-describedby="quick-count" value={base} onChange={(e) => setIdea(e.target.value)} />
        <p id="quick-count" className="mt-1 text-right text-xs text-muted-foreground">{base.length}/{QUICK_IDEA_MAX}</p>
        <ContextFields value={ctx} onChange={(c) => setIdea(base, c)} />
        <UnstuckAsk interest={base} />
      </div>
      <fieldset className="mt-8">
        <legend className="font-medium">How should the guide help?</legend>
        <div role="radiogroup" aria-label="How should the guide help?" className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
          {QUICK_CHOICES.map((c) => {
            const on = choice === c.id;
            return (
              <button type="button" role="radio" aria-checked={on} key={c.id} onClick={() => { setChoice(c.id); markTest("flavor_chosen"); }}
                className={`card-soft flex min-h-28 flex-col items-start gap-2 p-4 text-left transition motion-reduce:transition-none ${FLAVORS[c.id].bg} ${on ? "outline-2 outline-offset-2 outline-primary shadow-soft" : ""}`}>
                <span className="flex w-full items-center justify-between font-display text-xl">{c.label}{on && <Check className="size-5" aria-hidden="true" />}</span>
                <span className="text-sm">{c.line}</span>
              </button>
            );
          })}
        </div>
      </fieldset>
      <div className="mt-8 flex flex-col items-start gap-3">
        <Button variant="plain" className="btn-primary" disabled={!choice} onClick={go}>Give me a next step <ArrowRight className="size-4" /></Button>
        {!choice && <p className="text-xs text-muted-foreground">Pick one way above to continue.</p>}
        <p className="text-sm text-muted-foreground">
          AI help: {AI_MODES[ai].label} ·{" "}
          <button type="button" className="min-h-11 text-primary underline underline-offset-4" aria-expanded={showLevels} aria-controls="quick-levels" onClick={() => setShowLevels(!showLevels)}>change</button>
        </p>
        {showLevels && (
          <div id="quick-levels" role="radiogroup" aria-label="Cup · how much AI helps" className="grid w-full max-w-2xl gap-2 sm:grid-cols-3">
            {(Object.keys(AI_MODES) as AiMode[]).map((m) => (
              <button type="button" role="radio" aria-checked={ai === m} key={m} onClick={() => { setAi(m); markTest("level_chosen"); }}
                className={`chip min-h-11 flex-col items-start px-4 py-2 text-left text-sm ${AI_MODES[m].bg} ${ai === m ? "border-primary" : ""}`}>
                <span className="font-medium">{AI_MODES[m].label}</span><span className="text-xs">{AI_MODES[m].oneLine}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
