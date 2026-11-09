import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useStore, type Session } from "@/lib/store";
import { Header } from "@/components/zk/Header";
import { Button } from "@/components/ui/button";
import { ReflectionRecord } from "@/components/zk/ReflectionRecord";

export const Route = createFileRoute("/reflections")({
  head: () => ({ meta: [
    { title: "Private reflection history — Zikelato" },
    { name: "description", content: "Revisit your locally saved Zikelato reflections and session takeaways." },
    { property: "og:title", content: "Private reflection history — Zikelato" },
    { property: "og:description", content: "Your personal reflections stay in this browser, without feedback sharing." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: ReflectionHistory,
});

function ReflectionHistory() {
  const { past, set, reopen } = useStore();
  const [deleting, setDeleting] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const records = past.filter((entry) => entry.session.reflection?.completed && !entry.session.reflection.skipped);
  const withoutReflection = ({ reflection: _reflection, ...session }: Session): Session => session;
  const remove = (id: string) => {
    set((state) => ({ ...state,
      past: state.past.map((entry) => entry.session.id === id ? { ...entry, session: withoutReflection(entry.session) } : entry),
      session: state.session?.id === id ? withoutReflection(state.session) : state.session,
    }));
    setDeleting(null); setNotice("Reflection deleted. Your session and takeaway are still saved.");
  };
  return <div className="min-h-screen"><Header /><main id="main" tabIndex={-1} className="mx-auto max-w-3xl px-5 pb-24 pt-6">
    <p className="eyebrow">For you</p><h1 className="mt-3 text-4xl md:text-5xl">Reflection history</h1>
    <p className="mt-4 text-muted-foreground">Your answers stay in this browser and are not shared. Anyone using this browser can see them. They won’t appear on another device, and clearing browser data removes them.</p>
    <p role="status" className="mt-4 text-sm">{notice}</p>
    <ul className="mt-6 space-y-5">{records.map((entry) => {
      const reflection = entry.session.reflection;
      if (!reflection) return null;
      return <li key={entry.session.id} className="card-soft p-5">
        <h2 className="break-words text-xl">{entry.order.idea.trim() || "Open exploration"}</h2>
        <p className="mt-1 text-sm text-muted-foreground">Session: {new Date(entry.session.createdAt).toLocaleDateString()} · Questionnaire version {reflection.version}</p>
        <details className="mt-3"><summary className="cursor-pointer font-medium">View my answers</summary><ReflectionRecord reflection={reflection} /></details>
        <div className="mt-4 flex flex-wrap gap-3"><Button asChild variant="plain" className="btn-ghost"><Link to="/" onClick={() => reopen(entry.session.id)}>View session and takeaway</Link></Button>
          {deleting === entry.session.id ? <><span className="self-center text-sm">Delete only this reflection?</span><Button variant="plain" className="btn-ghost" onClick={() => remove(entry.session.id)}>Delete reflection</Button><Button variant="plain" className="btn-ghost" onClick={() => setDeleting(null)}>Cancel</Button></> : <Button variant="plain" className="text-sm text-destructive underline underline-offset-4" onClick={() => setDeleting(entry.session.id)}>Delete answers</Button>}
        </div>
      </li>;
    })}</ul>
    {!records.length && <p className="mt-8 text-muted-foreground">No saved reflections yet. Finish a reflection to save your answers here. Skipping does not add answers.</p>}
    <Button asChild variant="plain" className="btn-ghost mt-8"><Link to="/orders">Past orders</Link></Button>
  </main></div>;
}