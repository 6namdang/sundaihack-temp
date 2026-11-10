import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Trash2, Plus, Eraser, ImagePlus, Pin, Undo2, Redo2, Paintbrush, Pencil, PenTool, Highlighter } from "lucide-react";
import { Header } from "@/components/zk/Header";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import { loadPages, savePages, pinSketch, type IdeaPages, type Stroke } from "@/lib/idea-pages";
import { SketchDrawing } from "@/components/zk/SketchDrawing";
import { BRUSHES, SKETCH_INKS, strokeSegments } from "@/lib/sketch-brush";
import { JournalWriting } from "@/components/zk/JournalWriting";
import { TodoPlanner } from "@/components/zk/TodoPlanner";
import { useHydrated } from "@tanstack/react-router";

export const Route = createFileRoute("/idea")({
  head: () => ({ meta: [
    { title: "Your creative journal — Zikelato" },
    { name: "description", content: "A mood board, sketch page and to-do list to take your Zikelato idea further." },
    { property: "og:title", content: "Your creative journal — Zikelato" },
    { property: "og:description", content: "Mood board, sketch and to-do list for your idea." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: IdeaPagesView,
});

const TABS = [["writing", "Journal"], ["mood", "Mood board"], ["sketch", "Sketch"], ["todo", "To-do list"]] as const;
type Tab = (typeof TABS)[number][0];
const uid = () => Math.random().toString(36).slice(2, 9);
type BoardMedia = { id: string; url: string; name: string; kind: "image" | "video" };

function IdeaPagesView() {
  const hydrated = useHydrated();
  const { order } = useStore();
  const [pages, setPages] = useState<IdeaPages | null>(null);
  const [tab, setTab] = useState<Tab>("writing");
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
        <h1 className="text-4xl">Your creative journal</h1>
        <p className="mt-2 text-muted-foreground">{order.idea ? `For “${order.idea}”. ` : ""}Collect the mood, sketch it out, then list the next steps. Saved in this browser.</p>
        <div role="tablist" aria-label="Creative journal" className="mt-6 flex flex-wrap gap-2">
          {TABS.map(([id, label]) => (
            <Button variant="plain" key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
              className={`min-h-11 rounded-full border px-4 font-medium ${tab === id ? "bg-primary text-primary-foreground" : "bg-card"}`}>{label}</Button>
          ))}
        </div>
        <section role="tabpanel" className="mt-6">
          {!pages ? null : tab === "writing" ? <JournalWriting pages={pages} update={update} /> : tab === "mood" ? <Mood pages={pages} update={update} media={media} addMedia={addMedia} removeMedia={(id) => setMedia((items) => items.filter((m) => { if (m.id !== id) return true; URL.revokeObjectURL(m.url); mediaUrls.current.delete(m.url); return false; }))} /> : tab === "sketch" ? <Sketch pages={pages} update={update} onPin={() => { update((p) => pinSketch(p, uid())); setTab("mood"); }} /> : <TodoPlanner pages={pages} update={update} />}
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
              {m.kind === "sketch" ? <SketchDrawing strokes={m.strokes} /> : m.kind === "note" ? m.text : <span className="sr-only">Colour {m.text}</span>}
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
  const [ink, setInk] = useState<string>("--foreground");
  const [customColour, setCustomColour] = useState("#8855bb");
  const [brush, setBrush] = useState<NonNullable<Stroke["brush"]>>("pen");
  const [width, setWidth] = useState(4);
  const [opacity, setOpacity] = useState(100);
  const [redo, setRedo] = useState<Stroke[]>([]);
  const current = useRef<Stroke | null>(null);
  const draw = (strokes: Stroke[]) => {
    const canvas = ref.current; if (!canvas) return;
    const context = canvas.getContext("2d"); if (!context) return;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.lineCap = "round";
    const css = getComputedStyle(canvas);
    for (const stroke of strokes) {
      context.strokeStyle = stroke.color.startsWith("--") ? css.getPropertyValue(stroke.color).trim() : stroke.color;
      for (const segment of strokeSegments(stroke)) {
        context.lineWidth = segment.width; context.globalAlpha = segment.opacity;
        context.beginPath(); context.moveTo(segment.x1, segment.y1); context.lineTo(segment.x2, segment.y2); context.stroke();
        if (segment.x1 === segment.x2 && segment.y1 === segment.y2) { context.fillStyle = context.strokeStyle; context.beginPath(); context.arc(segment.x1, segment.y1, segment.width / 2, 0, Math.PI * 2); context.fill(); }
      }
    }
    context.globalAlpha = 1;
  };
  useEffect(() => draw(pages.strokes), [pages.strokes]);
  const point = (event: React.PointerEvent<HTMLCanvasElement>): [number, number] => { const r = event.currentTarget.getBoundingClientRect(); return [((event.clientX - r.left) / r.width) * 800, ((event.clientY - r.top) / r.height) * 500]; };
  const finish = () => { const stroke = current.current; current.current = null; if (stroke) { update((p) => ({ ...p, strokes: [...p.strokes, stroke] })); setRedo([]); } };
  const icons = { pen: PenTool, pencil: Pencil, marker: Highlighter, watercolour: Paintbrush };
  return <div>
    <div className="mb-4 space-y-4 border-y py-4">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Brush styles">{BRUSHES.map((item) => { const Icon = icons[item.id]; return <Button key={item.id} variant="outline" className={brush === item.id ? "min-h-11 border-primary bg-secondary" : "min-h-11"} aria-pressed={brush === item.id} onClick={() => { setBrush(item.id); setWidth(item.width); }}><Icon />{item.label}</Button>; })}
        <div className="ml-auto flex gap-1"><Button variant="outline" size="icon" title="Undo" aria-label="Undo" disabled={!pages.strokes.length} onClick={() => { const last = pages.strokes.at(-1); if (!last) return; setRedo((items) => [...items, last]); update((p) => ({ ...p, strokes: p.strokes.slice(0, -1) })); }}><Undo2 /></Button><Button variant="outline" size="icon" title="Redo" aria-label="Redo" disabled={!redo.length} onClick={() => { const last = redo.at(-1); if (!last) return; update((p) => ({ ...p, strokes: [...p.strokes, last] })); setRedo((items) => items.slice(0, -1)); }}><Redo2 /></Button><Button variant="outline" size="icon" title="Clear sketch" aria-label="Clear sketch" disabled={!pages.strokes.length} onClick={() => { update((p) => ({ ...p, strokes: [] })); setRedo([]); }}><Eraser /></Button></div>
      </div>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Ink colours">{SKETCH_INKS.map(([colour, label]) => <Button variant="plain" key={colour} title={label} aria-label={`${label} ink`} aria-pressed={ink === colour} onClick={() => setInk(colour)} className={`h-11 w-11 rounded-full border-2 p-0 ${ink === colour ? "outline-2 outline-ring outline-offset-2" : ""}`} style={{ background: `var(${colour})` }} />)}<label className="flex items-center gap-2 text-sm"><input type="color" aria-label="Custom ink colour" value={customColour} onChange={(event) => { setCustomColour(event.target.value); setInk(event.target.value); }} className="h-11 w-11 cursor-pointer" />Custom</label></div>
      <div className="grid gap-4 sm:grid-cols-2"><label className="text-sm font-medium">Brush size · {width}<input type="range" aria-label="Brush size" min="1" max="60" value={width} onChange={(event) => setWidth(Number(event.target.value))} className="block h-11 w-full accent-primary" /></label><label className="text-sm font-medium">Opacity · {opacity}%<input type="range" aria-label="Brush opacity" min="5" max="100" value={opacity} onChange={(event) => setOpacity(Number(event.target.value))} className="block h-11 w-full accent-primary" /></label></div>
    </div>
    <canvas ref={ref} width={800} height={500} aria-label="Sketch area — draw with mouse, finger or pen" className="w-full touch-none rounded-lg border bg-card"
      onPointerDown={(event) => { if (event.button !== 0) return; event.currentTarget.setPointerCapture(event.pointerId); current.current = { color: ink, brush, width, opacity: opacity / 100, points: [point(event)], pressures: [event.pointerType === "pen" ? event.pressure : 0.5] }; draw([...pages.strokes, current.current]); }}
      onPointerMove={(event) => { const stroke = current.current; if (!stroke) return; stroke.points.push(point(event)); stroke.pressures?.push(event.pointerType === "pen" ? event.pressure : 0.5); draw([...pages.strokes, stroke]); }}
      onPointerUp={finish} onPointerCancel={finish} />
    <div className="mt-4"><Button disabled={!pages.strokes.length} onClick={onPin}><Pin />Add sketch to mood board</Button></div>
  </div>;
}
