import { useEffect, useRef, useState } from "react";
import { AudioLines, ChevronDown, Image as ImageIcon, Lightbulb, Mic, MicOff, Plus, Send, SkipForward, Snowflake, Star, X, Puzzle, HeartHandshake, Sparkles, Users, Minimize2, SlidersHorizontal, TrafficCone, Heart, UserRound, Repeat, Blocks, MapPin, Combine, MessageSquareHeart, Palette, Eye, type LucideIcon } from "lucide-react";
import { uid, useStore, type Recap, type Session } from "@/lib/store";
import { AI_MODES, FLAVORS, activityExample, activityHintFor, activityText, planRound, type FlavorId } from "@/lib/zikelato";
import { askGuide, composeUnstuck, topicFromLegacyMessage } from "@/lib/unstuck";
import { SourcedGuideReply } from "./UnstuckNote";
import { GelatoCup } from "./GelatoCup";
import { StepTrail } from "./Header";
import { Button } from "@/components/ui/button";
import { useSpeech } from "@/hooks/use-speech";
import { VoiceMix } from "./VoiceMix";
import { ProgressTrail } from "./ProgressTrail";
import { readSystemPrompt } from "@/lib/system-prompt";
import { markTest } from "@/lib/test-log";
import { useSearch } from "@tanstack/react-router";

export function Create() {
  const { order, session, set, go, freeze } = useStore();
  const [text, setText] = useState("");
  const [photos, setPhotos] = useState<{ url: string; name: string }[]>([]);
  const [showExample, setShowExample] = useState(false);
  const [voiceConsent, setVoiceConsent] = useState(false);
  const [askVoice, setAskVoice] = useState(false);
  const [saved, setSaved] = useState(false);
  const [tray, setTray] = useState(false);
  const [newDisc, setNewDisc] = useState("");
  const [voiceMode, setVoiceMode] = useState(false);
  const [looking, setLooking] = useState(false);
  const busy = useRef(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const speech = useSpeech((t) => setText((p) => (p ? p + " " : "") + t));

  const quick = (useSearch({ strict: false }) as { flow?: string }).flow === "quick";
  useEffect(() => { if (session) markTest("result_shown"); }, [session]);
  useEffect(() => { setShowExample(false); }, [session?.pos]);
  useEffect(() => { endRef.current?.scrollIntoView({ block: "nearest" }); }, [session?.messages.length]);

  if (!session || !order.cup || !order.ai) {
    return <div className="py-20 text-center"><p>No session yet.</p><Button variant="plain" className="btn-primary mt-4" onClick={() => go("arrive")}>Start an order</Button></div>;
  }
  const ai = order.ai;
  const cup = order.cup;
  const cur = session.plan[session.pos];
  const roundLen = session.plan.length - session.roundStart;
  const remaining = (session.plan.length - session.pos) / roundLen;
  const upd = (fn: (s: Session) => Session) => set((st) => (st.session ? { ...st, session: fn(st.session) } : st));

  const send = async () => {
    if (busy.current || !cur || (!text.trim() && !photos.length)) return;
    busy.current = true;
    setLooking(true);
    const said = text.trim();
    const me = { id: uid(), role: "me" as const, text: said, photos: photos.map((p) => p.url), flavor: cur.flavor };
    const q = { id: uid(), role: "ai" as const, text: activityText(cur, order.idea, ai), flavor: cur.flavor, note: `q${session.pos}` };
    const interest = [order.idea.trim(), said].filter(Boolean).join(". ") || "this";
    upd((s) => ({ ...s, messages: [...s.messages, ...(s.messages.some((m) => m.note === q.note) ? [] : [q]), me] }));
    setText(""); setPhotos([]); speech.stop();
    let composed = composeUnstuck(interest, []);
    try {
      composed = await askGuide(interest.slice(0, 500));
    } catch {
      composed = composeUnstuck(interest, []);
    }
    const reply = {
      id: uid(),
      role: "ai" as const,
      text: composed.message,
      flavor: cur.flavor,
      note: "sourced",
      guideTopic: composed.topic,
      ...(composed.sources.length ? { sources: composed.sources } : {}),
    };
    upd((s) => ({ ...s, messages: [...s.messages, reply], awaitingNext: true }));
    busy.current = false;
    setLooking(false);
  };
  const advance = (completed: boolean) =>
    upd((s) => {
      const current = s.plan[s.pos];
      if (!current) return s;
      const pos = s.pos + 1;
      const done = pos >= s.plan.length;
      const prompt = { id: uid(), role: "ai" as const, text: completed ? `Spoonful taken · ${FLAVORS[current.flavor].label}` : `Skipped · ${activityText(current, order.idea, ai).split("\n").pop()}`, flavor: current.flavor, note: completed ? "done" : "skipped" };
      return { ...s, pos, completed: s.completed + (completed ? 1 : 0), awaitingNext: false, status: done ? "roundEnd" : "active", messages: [...s.messages, prompt] };
    });
  const keep = (t: string) => t.trim() && upd((s) => (s.discoveries.includes(t.trim()) ? s : { ...s, discoveries: [...s.discoveries, t.trim()] }));
  const addPhotos = (files: FileList | null) => {
    if (!files) return;
    const next = Array.from(files).filter((f) => f.type.startsWith("image/")).slice(0, 4 - photos.length).map((f) => ({ url: URL.createObjectURL(f), name: f.name }));
    setPhotos((p) => [...p, ...next]);
  };
  const toggleDictate = () => {
    if (speech.listening) { speech.stop(); return; }
    if (!voiceConsent) { setAskVoice(true); return; }
    speech.start();
  };
  const finish = () => {
    const firstMine = session.messages.find((m) => m.role === "me")?.text ?? "";
    const recap: Recap = session.recap ?? {
      started: order.idea.trim() || "An open curiosity.",
      explored: Array.from(new Set(session.usedFlavors)).map((f) => FLAVORS[f].label).join(", ") + ` — ${session.completed} spoonful${session.completed === 1 ? "" : "s"}.`,
      keep: session.discoveries.join("\n") || firstMine,
      surprised: "",
      next: "",
    };
    set((st) => ({ ...st, step: "recap", session: st.session && { ...st.session, status: "done", recap } }));
    window.scrollTo({ top: 0 });
  };

  const side = (
    <div className="space-y-6">
      <div className="text-center">
        <div className="flex justify-center"><GelatoCup flavors={order.flavors} capacity={Math.max(order.flavors.length, 1)} remaining={session.status === "roundEnd" ? 0.12 : remaining} size={140} /></div>
        <p className="mt-2 text-sm text-muted-foreground">{session.completed} spoonful{session.completed === 1 ? "" : "s"} taken · round {session.round + 1}</p>
        <p className="mt-1 text-xs text-muted-foreground">Take your time — nothing melts away.</p>
      </div>
      {cur && session.status === "active" && (
        <div className={`${FLAVORS[cur.flavor].bg} rounded-2xl p-4`}>
          <p className="eyebrow">Current flavor</p>
          <p className="font-display text-xl">{FLAVORS[cur.flavor].label}</p>
          <p className="text-sm text-muted-foreground">{FLAVORS[cur.flavor].tagline}</p>
        </div>
      )}
      <div>
        <h3 className="flex items-center gap-2 text-lg"><Star className="size-4 text-primary" /> Discoveries</h3>
        <ul className="mt-2 space-y-2">
          {session.discoveries.map((d, i) => (
            <li key={i} className="flex items-start justify-between gap-2 rounded-xl border bg-card px-3 py-2 text-sm">
              <span className="whitespace-pre-wrap">{d}</span>
              <Button variant="plain" aria-label="Remove discovery" className="rounded-full p-0.5 hover:bg-secondary" onClick={() => upd((s) => ({ ...s, discoveries: s.discoveries.filter((_, j) => j !== i) }))}><X className="size-3.5" /></Button>
            </li>
          ))}
          {!session.discoveries.length && <li className="text-sm text-muted-foreground">Star anything you want to keep.</li>}
        </ul>
        <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); keep(newDisc); setNewDisc(""); }}>
          <label htmlFor="disc" className="sr-only">Add a discovery</label>
          <input id="disc" className="field py-2 text-sm" placeholder="Add a note…" value={newDisc} onChange={(e) => setNewDisc(e.target.value)} />
          <Button variant="plain" className="btn-ghost px-3" aria-label="Add discovery"><Plus className="size-4" /></Button>
        </form>
      </div>
      <div className="flex flex-col gap-2">
        <Button variant="plain" className="btn-ghost" onClick={() => { freeze(); setSaved(true); }}><Snowflake className="size-4" /> Freeze your gelato</Button>
        {saved && <p className="text-center text-xs text-muted-foreground" role="status">Saved. Your idea won’t melt.</p>}
        <Button variant="plain" className="btn-ghost" onClick={() => { setText(""); go("flavors"); set((s) => ({ ...s, returnToCreate: true })); }}>Change flavors</Button>
        <Button variant="plain" className="text-sm text-muted-foreground underline underline-offset-4" onClick={finish}>Finish this round</Button>
      </div>
    </div>
  );

  return (
    <section>
      <ProgressTrail current={3} quick={quick} />
      {!quick && <StepTrail current={4} />}
      <p className="mb-4 max-w-xl text-base font-medium">This step: answer one short question at a time to find your next step.</p>
      <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
        <div className="min-w-0">
          {/* Mobile order tray */}
          <div className="card-soft mb-6 lg:hidden">
            <Button variant="plain" className="flex w-full items-center justify-between p-4" aria-expanded={tray} onClick={() => setTray(!tray)}>
              <span className="flex items-center gap-3"><GelatoCup flavors={order.flavors} capacity={Math.max(order.flavors.length, 1)} remaining={remaining} size={34} /> Your order</span>
              <ChevronDown className={`size-4 transition ${tray ? "rotate-180" : ""}`} />
            </Button>
            {tray && <div className="border-t p-4">{side}</div>}
          </div>

          <ol className="space-y-4" aria-label="Conversation">
            {session.messages.map((m) => (
              m.note === "done" || m.note === "skipped" ? (
                <li key={m.id} className="text-xs text-muted-foreground"><span className={`mr-2 inline-block h-2 w-2 rounded-full ${m.flavor ? FLAVORS[m.flavor].dot : ""}`} />{m.text}</li>
              ) : (
                <li key={m.id} className={m.role === "me" ? "ml-auto max-w-[85%]" : m.note === "sourced" ? "max-w-full" : "max-w-[85%]"}>
                  {m.note === "sourced" ? (
                    <>
                      <p className="sr-only">Zikelato: {m.text}</p>
                      <SourcedGuideReply reply={{ topic: m.guideTopic ?? topicFromLegacyMessage(m.text) ?? (order.idea.trim() || "your idea"), sources: m.sources ?? [], message: m.text }} />
                    </>
                  ) : (
                  <div className={`rounded-2xl px-4 py-3 ${m.role === "me" ? "bg-secondary" : "border bg-card"}`}>
                    <p className="sr-only">{m.role === "me" ? "You" : "Zikelato"}:</p>
                    {m.photos && m.photos.length > 0 && (
                      <div className="mb-2 flex flex-wrap gap-2">{m.photos.map((u) => <img key={u} src={u} alt="Your attached photo" className="h-20 w-20 rounded-lg object-cover" />)}</div>
                    )}
                    {m.note && m.note.startsWith("q") && <p className="eyebrow mb-1">{m.flavor ? FLAVORS[m.flavor].label : ""}</p>}
                    {m.note && m.role === "me" && <p className="text-xs text-muted-foreground">({m.note})</p>}
                    {m.text && <p className="whitespace-pre-wrap">{m.text}</p>}
                  </div>
                  )}
                  {m.role === "me" && m.text && (
                    <Button variant="plain" className="mt-1 text-xs text-muted-foreground hover:text-primary" onClick={() => keep(m.text)}><Star className="mr-1 inline size-3" aria-hidden />Keep as discovery</Button>
                  )}
                </li>
              )
            ))}
          </ol>
          <div ref={endRef} />

          {session.status === "roundEnd" && (
            <div className="card-soft mt-8 p-6 text-center sm:p-10">
              <h2 className="text-3xl md:text-4xl">Another scoop, or ready to <em className="text-primary">try something?</em></h2>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                <Button variant="plain" className="btn-primary" onClick={() => upd((s) => ({ ...s, plan: [...s.plan, ...planRound(order.flavors, cup, s.round + 1)], round: s.round + 1, roundStart: s.pos, status: "active" }))}>Continue this mix</Button>
                <Button variant="plain" className="btn-ghost" onClick={() => { set((s) => ({ ...s, returnToCreate: true })); go("flavors"); }}>Try another flavor</Button>
                <Button variant="plain" className="btn-ghost" onClick={finish}>Finish this round</Button>
              </div>
            </div>
          )}

          {session.status === "paused" && cur && (
            <div className="card-soft mt-8 p-6 sm:p-8">
              <p className="eyebrow">Your gelato is frozen</p>
              <p className="mt-2 text-sm text-muted-foreground">Your idea won’t melt. Your session waits right here — come back whenever.</p>
              <Button variant="plain" className="btn-primary mt-5" onClick={() => upd((s) => ({ ...s, status: "active" }))}>I’m back</Button>
            </div>
          )}

          {voiceMode && session.status !== "done" && (
            <VoiceMix
              context={{ idea: order.idea, help: AI_MODES[ai].label, flavors: order.flavors.map((f) => FLAVORS[f].label), questions: session.plan.slice(session.pos).map((p) => activityText(p, order.idea, ai)), instructions: readSystemPrompt() }}
              onSave={(lines) => upd((s) => ({ ...s, messages: [...s.messages, { id: uid(), role: "ai" as const, text: "Voice conversation transcript", note: "done" }, ...lines.map((l) => ({ id: uid(), role: l.role, text: l.text }))] }))}
              onExit={() => setVoiceMode(false)}
            />
          )}

          {!voiceMode && session.status === "active" && cur && (
            <div className="mt-8">
              <div className={`${FLAVORS[cur.flavor].bg} rounded-3xl p-6 sm:p-8`} aria-live="polite">
                <div className="flex items-start gap-4">
                  {(() => { const Icon = QUESTION_SYMBOLS[cur.flavor][cur.index] ?? QUESTION_ICONS[cur.flavor]; return (
                    <div className="flex shrink-0 flex-col items-center gap-1" aria-hidden="true">
                      <span className="grid size-16 place-items-center rounded-full border-2 border-foreground/15 bg-card sm:size-20"><Icon className="size-8 text-foreground sm:size-10" strokeWidth={1.75} /></span>
                      <span className="text-xs font-medium">{FLAVORS[cur.flavor].label}</span>
                    </div>); })()}
                  <div className="min-w-0">
                    <p className="eyebrow">Guide Question {session.pos - session.roundStart + 1}</p>
                    <h2 className="mt-3 whitespace-pre-wrap text-2xl leading-snug md:text-3xl">{activityText(cur, order.idea, ai)}</h2>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button variant="plain" className="chip bg-card" onClick={() => setShowExample(!showExample)} aria-expanded={showExample}><Lightbulb className="size-3.5" /> {showExample ? "Hide hint" : "Need a hint?"}</Button>
                  <Button variant="plain" className="chip bg-card" onClick={() => advance(false)}><SkipForward className="size-3.5" /> Skip</Button>
                </div>
                {showExample && (() => {
                  const hint = activityHintFor(cur, order.idea);
                  const topic = (order.idea.trim() || activityExample(cur)).split(/\s+/).slice(0, 8).join(" ");
                  const q = encodeURIComponent(topic);
                  return (
                    <div className="mt-4 rounded-2xl bg-card p-4 text-sm">
                        <span className="eyebrow block">Hint for this question</span>
                        <p className="mt-1 leading-relaxed">{hint.action}</p>
                        <p className="mt-3 text-muted-foreground">
                          <span className="font-medium text-foreground">Another idea (fiction): </span>
                          {hint.fiction}
                        </p>
                        <span className="mt-3 flex flex-wrap gap-2">
                          <a className="chip inline-flex h-11 items-center justify-center gap-2 p-0 pr-3" href={`https://www.pinterest.com/search/pins/?q=${q}`} target="_blank" rel="noopener noreferrer" aria-label="Pictures on Pinterest (opens in a new tab)" title="Pictures on Pinterest"><img src="https://www.google.com/s2/favicons?domain=pinterest.com&sz=64" alt="" width={24} height={24} className="h-5 w-5 shrink-0" /><span>Pictures</span></a>
                          <a className="chip inline-flex h-11 items-center justify-center gap-2 p-0 pr-3" href={`https://www.behance.net/search/projects?search=${q}`} target="_blank" rel="noopener noreferrer" aria-label="Design projects on Behance (opens in a new tab)" title="Design projects on Behance"><img src="https://www.google.com/s2/favicons?domain=behance.net&sz=64" alt="" width={24} height={24} className="h-5 w-5 shrink-0" /><span>Design projects</span></a>
                          <a className="chip inline-flex h-11 items-center justify-center gap-2 p-0 pr-3" href={`https://www.youtube.com/results?search_query=${q}%20tutorial`} target="_blank" rel="noopener noreferrer" aria-label="YouTube videos (opens in a new tab)" title="YouTube videos"><img src="https://www.google.com/s2/favicons?domain=youtube.com&sz=64" alt="" width={24} height={24} className="h-5 w-5 shrink-0" /><span>YouTube videos</span></a>
                          <a className="chip inline-flex h-11 items-center justify-center gap-2 p-0 pr-3" href={`https://scholar.google.com/scholar?q=${q}`} target="_blank" rel="noopener noreferrer" aria-label="Research papers (opens in a new tab)" title="Research papers"><img src="https://www.google.com/s2/favicons?domain=scholar.google.com&sz=64" alt="" width={24} height={24} className="h-5 w-5 shrink-0" /><span>Research papers</span></a>
                        </span>
                    </div>
                  );
                })()}
              </div>

              {session.awaitingNext ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button variant="plain" className="btn-primary" onClick={() => advance(true)}>Next spoonful</Button>
                  <Button variant="plain" className="btn-ghost" onClick={() => upd((s) => ({ ...s, awaitingNext: false }))}>Add more first</Button>
                </div>
              ) : (
                <>
                <div className="card-soft focus-within-ring mt-4 p-4">
                  <label htmlFor="reply" className="sr-only">Your response</label>
                  <textarea id="reply" rows={3} className="w-full resize-none bg-transparent outline-none" placeholder={speech.listening ? "Listening… your words will appear here to edit." : "Share what you thought, made, or noticed…"}
                    value={text} onChange={(e) => setText(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) send(); }} />
                  {photos.length > 0 && (
                    <ul className="mb-3 flex flex-wrap gap-2" aria-label="Attached photos">
                      {photos.map((p, i) => (
                        <li key={p.url} className="relative">
                          <img src={p.url} alt={p.name} className="h-16 w-16 rounded-lg object-cover" />
                          <Button variant="plain" aria-label={`Remove ${p.name}`} className="absolute -right-2 -top-2 rounded-full border bg-card p-0.5" onClick={() => setPhotos(photos.filter((_, j) => j !== i))}><X className="size-3" /></Button>
                        </li>
                      ))}
                    </ul>
                  )}
                  {askVoice && !voiceConsent && (
                    <div className="mb-3 rounded-xl bg-secondary p-3 text-sm">
                      Dictating uses your browser’s built-in speech recognition. Depending on your browser, audio may be sent to its provider (for example Google in Chrome) to transcribe. Zikelato never stores audio — you’ll get editable text before sending.
                      <div className="mt-2 flex gap-2">
                        <Button variant="plain" className="btn-primary px-3 py-1.5 text-sm" onClick={() => { setVoiceConsent(true); setAskVoice(false); speech.start(); }}>Allow microphone</Button>
                        <Button variant="plain" className="btn-ghost px-3 py-1.5" onClick={() => setAskVoice(false)}>Not now</Button>
                      </div>
                    </div>
                  )}
                  {speech.error && <p className="mb-2 text-sm text-destructive" role="alert">{speech.error}</p>}
                  {photos.length > 0 && <p className="mb-2 text-xs text-muted-foreground">Photos stay in this browser tab only. The prototype can’t interpret images yet.</p>}
                  <p className="eyebrow mt-1">Add to your answer</p>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      <Button variant="plain" className="chip" onClick={toggleDictate} aria-pressed={speech.listening}>
                        {speech.listening ? <MicOff className="size-3.5" /> : <Mic className="size-3.5" />} {speech.listening ? "Stop dictating" : "Dictate"}
                      </Button>
                      <Button variant="plain" className="chip" onClick={() => fileRef.current?.click()} disabled={photos.length >= 4}><ImageIcon className="size-3.5" /> Add photo</Button>
                      <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => { addPhotos(e.target.files); e.target.value = ""; }} />
                    </div>
                    <Button variant="plain" className="btn-primary px-4 py-2" onClick={send} disabled={looking || (!text.trim() && !photos.length)}><Send className="size-4" /> {looking ? "Looking up a source…" : "Send"}</Button>
                  </div>
                  {speech.listening && <p className="mt-2 text-xs text-muted-foreground">Dictating is on — your words appear in the box above, ready to edit before you send.</p>}
                </div>
                </>
              )}
              {!session.awaitingNext && (
                <>
                  <div className="mt-4 rounded-2xl border border-dashed border-border/70 bg-card/60 p-4">
                    <p className="eyebrow">Rather talk than type?</p>
                    <div className="mt-2 flex flex-wrap items-center gap-3">
                      <Button variant="plain" className="chip" onClick={() => { speech.stop(); setVoiceMode(true); }}><AudioLines className="size-3.5" /> Talk with the guide</Button>
                      <span className="text-xs text-muted-foreground">A spoken conversation with pause and transcript.</span>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-1.5 border-t border-dashed pt-4">
                    <span className="eyebrow mr-1 self-center">Need a break?</span>
                    <Button variant="plain" className="chip" onClick={() => upd((s) => ({ ...s, status: "paused" }))}><Snowflake className="size-3.5" /> Freeze your gelato</Button>
                  </div>
                </>
              )}
            </div>
          )}
          <p className="mt-6 text-xs text-muted-foreground">When you send an answer, the guide looks up free web pages and cites them. It asks what step you are in and offers a small try. It does not hand you the finished answer. “Talk with the guide” is a live AI voice conversation; “Dictate your answer” only turns your speech into editable text.</p>
        </div>
        <aside className="hidden lg:block" aria-label="Your order"><div className="card-soft sticky top-6 p-5">{side}</div></aside>
      </div>
    </section>
  );
}

const QUESTION_ICONS = { tinker: Puzzle, reflect: HeartHandshake, spark: Sparkles, express: Users } as const;

/** One symbol per guide question, in the same order as the questions in src/lib/zikelato.ts. */
const QUESTION_SYMBOLS: Record<FlavorId, readonly LucideIcon[]> = {
  tinker: [Minimize2, SlidersHorizontal, TrafficCone],
  reflect: [Heart, UserRound, Repeat],
  spark: [Blocks, MapPin, Combine],
  express: [MessageSquareHeart, Palette, Eye],
};
