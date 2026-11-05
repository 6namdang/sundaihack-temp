import { useState } from "react";
import { Download, Check } from "lucide-react";
import { useStore, type Recap } from "@/lib/store";
import { maxFlavors } from "@/lib/zikelato";
import { GelatoCup } from "./GelatoCup";
import { StepTrail } from "./Header";

const FIELDS: { key: keyof Recap; label: string }[] = [
  { key: "started", label: "What I started with" },
  { key: "explored", label: "What I explored" },
  { key: "keep", label: "What I want to keep" },
  { key: "surprised", label: "What surprised me" },
  { key: "next", label: "One small next action" },
];

export function RecapView() {
  const { session, order, set, freeze, newOrder, go } = useStore();
  const [saved, setSaved] = useState(false);
  if (!session?.recap) return <div className="py-20 text-center"><button className="btn-primary" onClick={() => go("arrive")}>Start an order</button></div>;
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
  };
  return (
    <section>
      <StepTrail current={5} />
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow">Take something with you</p>
          <h2 className="mt-3 text-4xl md:text-5xl">Your <em className="text-primary">recap.</em></h2>
          <p className="mt-3 text-muted-foreground">Everything is editable. Make it sound like you.</p>
        </div>
        <GelatoCup flavors={order.flavors} capacity={maxFlavors(order.cup)} remaining={0.12} size={90} />
      </div>
      <div className="mt-10 grid max-w-3xl gap-5">
        {FIELDS.map((f) => (
          <div key={f.key}>
            <label htmlFor={`r-${f.key}`} className="eyebrow">{f.label}</label>
            <textarea id={`r-${f.key}`} rows={f.key === "keep" ? 4 : 2} className="field mt-2" value={recap[f.key]} onChange={(e) => edit(f.key, e.target.value)}
              placeholder={f.key === "next" ? "Something you could do in the next day or two…" : ""} />
          </div>
        ))}
      </div>
      <div className="mt-10 flex flex-wrap gap-2">
        <button className="btn-primary" onClick={() => { freeze(); setSaved(true); }}>{saved ? <><Check className="size-4" /> Saved to past orders</> : "Save recap"}</button>
        <button className="btn-ghost" onClick={download}><Download className="size-4" /> Download</button>
        <button className="btn-ghost" onClick={() => set((s) => (s.session ? { ...s, step: "create", session: { ...s.session, status: "roundEnd" } } : s))}>Back to session</button>
        <button className="btn-ghost" onClick={newOrder}>New order</button>
      </div>
    </section>
  );
}
