import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Trash2, Plus, Eraser, ImagePlus, Pin } from "lucide-react";
import { Header } from "@/components/zk/Header";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import { loadPages, savePages, progress, pinSketch, type IdeaPages, type Stroke } from "@/lib/idea-pages";
import { useHydrated } from "@tanstack/react-router";

export const Route = createFileRoute("/idea")({
  head: () => ({ meta: [
    { title: "Your idea pages — Zikelato" },
    { name: "description", content: "A mood board, sketch page and to-do list to take your Zikelato idea further." },
    { property: "og:title", content: "Your idea pages — Zikelato" },
    { property: "og:description", content: "Mood board, sketch and to-do list for your idea." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: IdeaPagesView,
});

const TABS = [["mood", "Mood board"], ["sketch", "Sketch"], ["todo", "To-do list"]] as const;
type Tab = (typeof TABS)[number][0];
const uid = () => Math.random().toString(36).slice(2, 9);
const INKS = ["--foreground", "--lead", "--first", "--express"];
type BoardMedia = { id: string; url: string; name: string; kind: "image" | "video" };

function IdeaPagesView() {
  const hydrated = useHydrated();
  const { order } = useStore();
  const [pages, setPages] = useState<IdeaPages | null>(null);
  const [tab, setTab] = useState<Tab>("mood");
  const [media, setMedia] = useState<BoardMedia[]>([]);
  const mediaUrls = useRef(new Set<string>());
  useEffect(() => () => { mediaUrls.current.forEach((url) => URL.revokeObjectURL(url)); }, []);
  const addMedia = (files: FileList | null) => {
    const added = Array.from(files ?? []).filter((f) => f.type.startsWith("image/") || f.type.startsWith("video/")).map((f): BoardMedia => {
      const url = URL.createObjectURL(f); mediaUrls.current.add(url);
      return { id: uid(), url, name: f.name, kind: f.type.startsWith("video/") ? "video" : "image" };
    });
    setMedia((m) => [...m, ...added]);
  };
  useEffect(() => { if (hydrated) setPages(loadPages(order.idea)); }, [hydrated, order.idea]);
  const update = (fn: (p: IdeaPages) => IdeaPages) => setPages((p) => { if (!p) return p; const n = fn(p); savePages(n); return n; });

  return (
    <div className="min-h-screen">
      <Header />
      <main id="main" className="mx-auto max-w-4xl px-5 py-10">
        <h1 className="text-4xl">Your idea pages</h1>
        <p className="mt-2 text-muted-foreground">{order.idea ? `For “${order.idea}”. ` : ""}Collect the mood, sketch it out, then list the next steps. Saved in this browser.</p>
        <div role="tablist" aria-label="Idea pages" className="mt-6 flex flex-wrap gap-2">
          {TABS.map(([id, label]) => (
            <Button variant="plain" key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
              className={`min-h-11 rounded-full border px-4 font-medium ${tab === id ? "bg-primary text-primary-foreground" : "bg-card"}`}>{label}</Button>
          ))}
        </div>
        <section role="tabpanel" className="mt-6">
          {!pages ? null : tab === "mood" ? <Mood pages={pages} update={update} media={media} addMedia={addMedia} removeMedia={(id) => setMedia((items) => items.filter((m) => { if (m.id !== id) return true; URL.revokeObjectURL(m.url); mediaUrls.current.delete(m.url); return false; }))} /> : tab === "sketch" ? <Sketch pages={pages} update={update} onPin={() => { update((p) => pinSketch(p, uid())); setTab("mood"); }} /> : <Todos pages={pages} update={update} />}
        </section>
      </main>
    </div>
  );
}

type P = { pages: IdeaPages; update: (fn: (p: IdeaPages) => IdeaPages) => void };

function Mood({ pages, update, media, addMedia, removeMedia }: P & { media: BoardMedia[]; addMedia: (files: FileList | null) => void; removeMedia: (id: string) => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState("");
  const [colour, setColour] = useState("#f7b994");
  return (
    <div>
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex-1 min-w-56"><span className="text-sm font-medium">A word, feeling or reference</span>
          <input value={text} onChange={(e) => setText(e.target.value)} className="mt-1 block min-h-11 w-full rounded-xl border bg-card px-3" /></label>
        <Button disabled={!text.trim()} onClick={() => { update((p) => ({ ...p, mood: [...p.mood, { id: uid(), kind: "note", text: text.trim() }] })); setText(""); }}><Plus /> Add note</Button>
        <label className="flex items-center gap-2"><span className="text-sm font-medium">Colour</span>
          <input type="color" value={colour} onChange={(e) => setColour(e.target.value)} className="h-11 w-11 rounded" /></label>
        <Button variant="outline" onClick={() => update((p) => ({ ...p, mood: [...p.mood, { id: uid(), kind: "colour", text: colour }] }))}><Plus /> Add colour</Button>
        <Button variant="outline" onClick={() => fileRef.current?.click()}><ImagePlus /> Add pictures / video</Button>
        <input ref={fileRef} type="file" accept="image/*,video/*" multiple className="hidden" aria-label="Mood board pictures and videos" onChange={(e) => { addMedia(e.target.files); e.target.value = ""; }} />
      </div>
      {media.length > 0 && <p className="mt-3 text-sm text-muted-foreground">Pictures and videos stay here until you reload or leave this page. Notes, colours and sketches are saved in this browser.</p>}
      {pages.mood.length === 0 && media.length === 0 ? <p className="mt-8 text-muted-foreground">Your board is empty. Add words, colours, pictures or a video.</p> : (
        <ul aria-label="Mood board items" className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {pages.mood.map((m) => (
            <li key={m.id} className="relative flex min-h-28 items-center justify-center rounded-2xl border bg-card p-3 text-center font-medium" style={m.kind === "colour" ? { background: m.text } : undefined}>
              {m.kind === "sketch" ? <svg role="img" aria-label="My sketch" viewBox="0 0 800 500" className="aspect-[8/5] w-full"><title>My sketch</title>{m.strokes.map((s, i) => <polyline key={i} points={s.points.map((p) => p.join(",")).join(" ")} fill="none" stroke={`var(${s.color})`} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />)}</svg> : m.kind === "note" ? m.text : <span className="sr-only">Colour {m.text}</span>}
              <Button variant="plain" aria-label={`Remove ${m.kind === "colour" ? "colour" : m.text}`} onClick={() => update((p) => ({ ...p, mood: p.mood.filter((x) => x.id !== m.id) }))} className="absolute right-1 top-1 grid h-11 w-11 place-items-center rounded-full bg-card/80"><Trash2 className="h-4 w-4" /></Button>
            </li>
          ))}
          {media.map((m) => <li key={m.id} className="overflow-hidden rounded-lg border bg-card"><figure>{m.kind === "video" ? <video src={m.url} controls preload="metadata" playsInline aria-label={m.name} className="aspect-video w-full bg-muted object-contain" /> : <img src={m.url} alt={m.name} className="aspect-video w-full object-contain" />}<figcaption className="flex items-center justify-between gap-2 px-3 py-2"><span className="min-w-0 break-words text-sm">{m.name}</span><Button variant="plain" className="shrink-0" aria-label={`Remove ${m.name}`} onClick={() => removeMedia(m.id)}><Trash2 className="size-4" /></Button></figcaption></figure></li>)}
        </ul>
      )}
    </div>
  );
}

function Sketch({ pages, update, onPin }: P & { onPin: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [ink, setInk] = useState(0);
  const current = useRef<Stroke | null>(null);
  const draw = (strokes: Stroke[]) => {
    const c = ref.current; if (!c) return; const g = c.getContext("2d"); if (!g) return;
    g.clearRect(0, 0, c.width, c.height); g.lineWidth = 4; g.lineCap = "round"; g.lineJoin = "round";
    const css = getComputedStyle(c);
    for (const s of strokes) {
      g.strokeStyle = css.getPropertyValue(s.color).trim() || "#333";
      g.beginPath(); s.points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
    }
  };
  useEffect(() => draw(pages.strokes), [pages.strokes]);
  const pt = (e: React.PointerEvent<HTMLCanvasElement>): [number, number] => { const r = e.currentTarget.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 800, ((e.clientY - r.top) / r.height) * 500]; };
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {INKS.map((c, i) => <button key={c} aria-label={`Ink ${i + 1}`} aria-pressed={ink === i} onClick={() => setInk(i)} className={`h-11 w-11 rounded-full border-2 ${ink === i ? "outline-2 outline-offset-2" : ""}`} style={{ background: `var(${c})` }} />)}
        <Button variant="outline" onClick={() => update((p) => ({ ...p, strokes: p.strokes.slice(0, -1) }))}>Undo</Button>
        <Button variant="outline" onClick={() => update((p) => ({ ...p, strokes: [] }))}><Eraser /> Clear</Button>
        <Button disabled={!pages.strokes.length} onClick={onPin}><Pin /> Add sketch to mood board</Button>
      </div>
      <canvas ref={ref} width={800} height={500} aria-label="Sketch area — draw with mouse, finger or pen"
        className="w-full touch-none rounded-2xl border bg-card"
        onPointerDown={(e) => { const color = INKS[ink]; if (!color) return; e.currentTarget.setPointerCapture(e.pointerId); current.current = { color, points: [pt(e)] }; }}
        onPointerMove={(e) => { if (!current.current) return; current.current.points.push(pt(e)); draw([...pages.strokes, current.current]); }}
        onPointerUp={() => { const s = current.current; current.current = null; if (s && s.points.length > 1) update((p) => ({ ...p, strokes: [...p.strokes, s] })); }} />
    </div>
  );
}

function Todos({ pages, update }: P) {
  const [text, setText] = useState("");
  const pct = progress(pages.todos);
  return (
    <div>
      <p className="font-medium">{pct}% done</p>
      <div className="mt-2 h-3 rounded-full bg-muted" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="To-do progress"><div className="h-3 rounded-full bg-primary" style={{ width: `${pct}%` }} /></div>
      <form className="mt-5 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (!text.trim()) return; update((p) => ({ ...p, todos: [...p.todos, { id: uid(), text: text.trim(), done: false }] })); setText(""); }}>
        <label className="flex-1"><span className="sr-only">New step</span><input value={text} onChange={(e) => setText(e.target.value)} placeholder="Add a next step" className="min-h-11 w-full rounded-xl border bg-card px-3" /></label>
        <Button type="submit"><Plus /> Add</Button>
      </form>
      <ul className="mt-4 space-y-2">
        {pages.todos.map((t) => (
          <li key={t.id} className="flex items-center gap-3 rounded-xl border bg-card px-3 py-2">
            <input type="checkbox" id={t.id} checked={t.done} onChange={() => update((p) => ({ ...p, todos: p.todos.map((x) => x.id === t.id ? { ...x, done: !x.done } : x) }))} className="h-6 w-6" />
            <label htmlFor={t.id} className={`flex-1 ${t.done ? "line-through text-muted-foreground" : ""}`}>{t.text}</label>
            <button aria-label={`Remove ${t.text}`} onClick={() => update((p) => ({ ...p, todos: p.todos.filter((x) => x.id !== t.id) }))} className="grid h-11 w-11 place-items-center"><Trash2 className="h-4 w-4" /></button>
          </li>
        ))}
      </ul>
    </div>
  );
}
