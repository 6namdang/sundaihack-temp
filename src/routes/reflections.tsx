import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Download } from "lucide-react";
import { useStore, type Session } from "@/lib/store";
import { Header } from "@/components/zk/Header";
import { Button } from "@/components/ui/button";
import { ReflectionRecord } from "@/components/zk/ReflectionRecord";
import { selectedReflections, deliverReflectionPdf } from "@/lib/reflection-pdf";
import { ReflectionSearch } from "@/components/zk/ReflectionSearch";
import type { SearchMatch } from "@/lib/reflection-search";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";

export const Route = createFileRoute("/reflections")({
  head: () => ({ meta: [
    { title: "Private reflection history — Zikelato" },
    { name: "description", content: "Revisit your locally saved Zikelato reflections and session takeaways." },
    { property: "og:title", content: "Private reflection history — Zikelato" },
    { property: "og:description", content: "Revisit local reflections, find past answers with optional AI search, and preview a private PDF export." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: ReflectionHistory,
});

function ReflectionHistory() {
  const { past, set, reopen } = useStore();
  const [deleting, setDeleting] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [pdf, setPdf] = useState<Blob | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [preview, setPreview] = useState(false);
  const [matches, setMatches] = useState<SearchMatch[] | null>(null);
  const records = past.filter((entry) => entry.session.reflection?.completed && !entry.session.reflection.skipped);
  const visible = matches === null ? records : matches.flatMap((match) => { const entry = records.find((entry) => entry.session.id === match.id); return entry ? [entry] : []; });
  const exportEntries = selectedReflections(records, selected);
  const toggle = (id: string) => { setSelected((ids) => ids.includes(id) ? ids.filter((value) => value !== id) : [...ids, id]); setPdf(null); };
  const prepare = async () => {
    const entries = selectedReflections(records, selected);
    if (!entries.length) return;
    setPreparing(true); setNotice("");
    try {
      const { createReflectionPdf } = await import("@/lib/reflection-pdf");
      const response = await fetch("/fonts/reflection-sans.ttf");
      if (!response.ok) throw new Error("Font unavailable");
      const bytes = await createReflectionPdf(entries, await response.arrayBuffer());
      setPdf(new Blob([new Uint8Array(bytes)], { type: "application/pdf" }));
      setNotice("Your private PDF is ready. Confirm and download to save it on your device.");
    } catch { setNotice("The PDF could not be prepared. Please try again. Your answers are still saved."); }
    finally { setPreparing(false); }
  };
  const withoutReflection = ({ reflection: _reflection, ...session }: Session): Session => session;
  const remove = (id: string) => {
    set((state) => ({ ...state,
      past: state.past.map((entry) => entry.session.id === id ? { ...entry, session: withoutReflection(entry.session) } : entry),
      session: state.session?.id === id ? withoutReflection(state.session) : state.session,
    }));
    setDeleting(null); setNotice("Reflection deleted. Your session and takeaway are still saved.");
    setSelected((ids) => ids.filter((value) => value !== id)); setPdf(null);
  };
  return <div className="min-h-screen"><Header /><main id="main" tabIndex={-1} className="mx-auto max-w-3xl px-5 pb-24 pt-6">
    <p className="eyebrow">For you</p><h1 className="mt-3 text-4xl md:text-5xl">Reflection history</h1>
    <p className="mt-4 text-muted-foreground">Your saved answers stay in this browser. Only an AI search you allow sends answers for matching. Anyone using this browser can see them. They won’t appear on another device, and clearing browser data removes them.</p>
    {records.length > 0 && <ReflectionSearch records={records} selected={selected} onResults={setMatches} />}
    <p role="status" className="mt-4 text-sm">{notice}</p>
    {records.length > 0 && <div className="mt-5 flex flex-wrap items-center gap-3 border-y py-4">
      <span className="text-sm">{selected.length} selected</span>
      <Button variant="plain" className="btn-ghost" disabled={preparing} onClick={() => { setSelected(records.map((entry) => entry.session.id)); setPdf(null); }}>Select all</Button>
      <Button variant="plain" className="text-sm underline underline-offset-4" disabled={preparing || !selected.length} onClick={() => { setSelected([]); setPdf(null); }}>Clear selection</Button>
      <Button variant="plain" className="btn-primary" disabled={preparing || !selected.length} onClick={() => { setPreview(true); setNotice(""); }}><Download />Preview selected PDF</Button>
    </div>}
    <Dialog open={preview} onOpenChange={setPreview}><DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto">
      <DialogTitle>Preview your private PDF</DialogTitle>
      <DialogDescription>{exportEntries.length} selected reflection{exportEntries.length === 1 ? "" : "s"}. Only the answers below will be exported. PDF export does not send your answers.</DialogDescription>
      <p className="text-sm text-muted-foreground">File: zikelato-private-reflections.pdf. Your browser usually saves it to Downloads or asks you to choose a folder. On mobile, choose Save to Files and a location. Zikelato cannot see or choose the final folder; no copy is saved to Lovable Cloud.</p>
      <div className="max-h-[25dvh] overflow-y-auto border-y sm:max-h-[45dvh]">{exportEntries.map((entry) => entry.session.reflection && <section key={entry.session.id} className="py-4"><h2 className="break-words text-xl">{entry.order.idea.trim() || "Open exploration"}</h2><p className="text-sm text-muted-foreground">Session: {new Date(entry.session.createdAt).toLocaleDateString()} · Questionnaire version {entry.session.reflection.version}</p><ReflectionRecord reflection={entry.session.reflection} /></section>)}</div>
      <p role="status" className="text-sm">{notice}</p>
      <div className="flex flex-wrap gap-3"><Button variant="plain" className="btn-ghost" disabled={preparing} onClick={() => setPreview(false)}>Cancel</Button>
      {pdf ? <Button variant="plain" className="btn-primary" onClick={() => deliverReflectionPdf(pdf)}><Download />Confirm and download PDF</Button> : <Button variant="plain" className="btn-primary" disabled={preparing || !exportEntries.length} onClick={prepare}><Download />{preparing ? "Preparing PDF…" : "Confirm and prepare PDF"}</Button>}</div>
    </DialogContent></Dialog>
    <ul className="mt-6 space-y-5">{visible.map((entry) => {
      const reflection = entry.session.reflection;
      if (!reflection) return null;
      return <li key={entry.session.id} className="card-soft p-5">
        <label className="mb-3 flex min-h-11 cursor-pointer items-center gap-3 text-sm"><input type="checkbox" className="accent-primary" checked={selected.includes(entry.session.id)} disabled={preparing} onChange={() => toggle(entry.session.id)} />Select reflection: {entry.order.idea.trim() || "Open exploration"}</label>
        <h2 className="break-words text-xl">{entry.order.idea.trim() || "Open exploration"}</h2>
        {matches?.find((match) => match.id === entry.session.id) && <div className="mt-3 border-l-2 border-primary pl-3 text-sm"><p>{matches.find((match) => match.id === entry.session.id)?.reason}</p><blockquote className="mt-1 whitespace-pre-wrap break-words text-muted-foreground">“{matches.find((match) => match.id === entry.session.id)?.evidence}”</blockquote></div>}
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