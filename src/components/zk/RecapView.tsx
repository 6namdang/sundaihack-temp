import { useState } from "react";
import { Download, Check } from "lucide-react";
import { useStore, type Recap } from "@/lib/store";
import { GelatoCup } from "./GelatoCup";
import { StepTrail } from "./Header";
import { Button } from "@/components/ui/button";
import { ReflectionSurvey } from "./ReflectionSurvey";
import { useEffect } from "react";
import { useSearch } from "@tanstack/react-router";
import { ProgressTrail } from "./ProgressTrail";
import { markTest } from "@/lib/test-log";

const FIELDS: { key: keyof Recap; label: string; hint: string }[] = [
  { key: "started", label: "My starting idea", hint: "The idea or question you brought." },
  { key: "explored", label: "What I explored in this session", hint: "The activities and flavors you explored." },
  { key: "keep", label: "What I want to remember", hint: "A thought or discovery worth keeping." },
  { key: "surprised", label: "What surprised me", hint: "Something you did not expect. You can leave this blank." },
  { key: "next", label: "My next small step", hint: "One thing you would like to try. You can leave this blank." },
];

export function RecapView() {
  const { session } = useStore();
  const [viewSession, setViewSession] = useState(Boolean(session?.reflection?.completed));
  useEffect(() => { markTest("recap_reached"); }, []);
  return viewSession ? <SessionTakeaway /> : <ReflectionSurvey onView={() => setViewSession(true)} />;
}

function SessionTakeaway() {
  const { session, order, set, freeze, newOrder, go } = useStore();
  const [saved, setSaved] = useState(false);
  const quick = (useSearch({ strict: false }) as { flow?: string }).flow === "quick";
  if (!session?.recap) return <div className="py-20 text-center"><Button variant="plain" className="btn-primary" onClick={() => go("arrive")}>Start an order</Button></div>;
  const recap = session.recap;
  const edit = (k: keyof Recap, v: string) => {
    setSaved(false);
    set((s) => (s.session?.recap ? { ...s, session: { ...s.session, recap: { ...s.session.recap, [k]: v } } } : s));
  };
  const download = () => {
    const md = `# Zikelato session — ${new Date(session.createdAt).toLocaleDateString()}\n\n` + FIELDS.map((f) => `## ${f.label}\n${recap[f.key] || "—"}\n`).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([md], { type: "text/markdown" }));
    a.download = `zikelato-session-${session.id}.md`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  return (
    <section>
      <ProgressTrail current={4} quick={quick} large />
      <StepTrail current={5} />
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow">Take something with you</p>
          <h2 className="mt-3 text-4xl md:text-5xl">Your <em className="text-primary">recap.</em></h2>
          <p className="mt-3 max-w-xl text-base font-medium">This step: see what you made and keep it.</p>
          <p className="mt-3 text-muted-foreground">Everything is editable. Make it sound like you.</p>
        </div>
        <GelatoCup flavors={order.flavors} capacity={Math.max(order.flavors.length, 1)} remaining={0.12} size={90} />
      </div>
      <div className="mt-10 grid max-w-3xl gap-5">
        {FIELDS.map((f) => (
          <div key={f.key}>
            <label htmlFor={`r-${f.key}`} className="text-lg font-medium">{f.label}</label>
            <p id={`hint-${f.key}`} className="mt-1 text-sm text-muted-foreground">{f.hint}</p>
            <textarea aria-describedby={`hint-${f.key}`} id={`r-${f.key}`} rows={f.key === "keep" ? 5 : 3} className="field mt-2 resize-y" value={recap[f.key]} onChange={(e) => edit(f.key, e.target.value)}
              placeholder={f.key === "next" ? "Something you could do in the next day or two…" : ""} />
          </div>
        ))}
      </div>
      <p role="status" className="mt-6 min-h-6 text-sm text-muted-foreground">{saved ? "Your recap is saved in My ideas in this browser." : ""}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button variant="plain" className="btn-primary" onClick={() => { freeze(); setSaved(true); }}><Check className="size-4" /> Save recap</Button>
        <Button variant="plain" className="btn-ghost" onClick={download}><Download className="size-4" /> Download</Button>
        <Button variant="plain" className="btn-ghost" onClick={() => set((s) => (s.session ? { ...s, step: "create", session: { ...s.session, status: "roundEnd" } } : s))}>Back to session</Button>
        <Button variant="plain" className="btn-ghost" onClick={newOrder}>New idea</Button>
      </div>
    </section>
  );
}
