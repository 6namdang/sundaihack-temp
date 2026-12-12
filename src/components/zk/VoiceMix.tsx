import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Mic, Pause, Play, PhoneOff, Volume2 } from "lucide-react";
import { useLiveVoice, type LiveEvent } from "@/hooks/use-live-voice";
import { Button } from "@/components/ui/button";

export type VoiceLine = { role: "me" | "ai"; text: string };
export type VoiceContext = { idea: string; help: string; flavors: string[]; questions: string[]; instructions?: string };

/** Concatenate caption fragments exactly; start a new row when the speaker changes. */
export function addCaption(lines: VoiceLine[], role: VoiceLine["role"], delta: string): VoiceLine[] {
  const last = lines[lines.length - 1];
  if (last && last.role === role) return [...lines.slice(0, -1), { role, text: last.text + delta }];
  return [...lines, { role, text: delta }];
}

export function VoiceMix({ context, onSave, onExit }: { context: VoiceContext; onSave: (lines: VoiceLine[]) => void; onExit: () => void }) {
  const [lines, setLines] = useState<VoiceLine[]>([]);
  const [paused, setPaused] = useState(false);
  const savedRef = useRef(false);
  const linesRef = useRef(lines);
  linesRef.current = lines;
  const onEvent = (e: LiveEvent) => {
    const delta = typeof e["delta"] === "string" ? e["delta"] : "";
    if (!delta) return;
    if (e.type === "session.input_transcript.delta") setLines((l) => addCaption(l, "me", delta));
    if (e.type === "session.output_transcript.delta") setLines((l) => addCaption(l, "ai", delta));
  };
  const voice = useLiveVoice({ context, onEvent });
  const idle = voice.status === "idle" || voice.status === "closed";

  useEffect(() => {
    if (voice.status === "closed" && !savedRef.current && linesRef.current.some((l) => l.text.trim())) {
      savedRef.current = true;
      onSave(linesRef.current.map((l) => ({ ...l, text: l.text.trim() })).filter((l) => l.text));
    }
  }, [voice.status, onSave]);

  const togglePause = () => {
    const next = !paused;
    voice.setMuted(next);
    if (voice.audioRef.current) voice.audioRef.current.muted = next;
    setPaused(next);
  };
  const start = () => { savedRef.current = false; setLines([]); setPaused(false); if (voice.audioRef.current) voice.audioRef.current.muted = false; voice.start(); };

  const statusText = paused ? "Paused — the guide can’t hear you" : { idle: "Ready when you are", connecting: "Connecting…", connected: "Listening — just talk", stopping: "Ending…", closed: "Call ended" }[voice.status];

  return (
    <section className="mt-8 rounded-3xl bg-secondary p-6 sm:p-8" aria-label="Voice-only mode">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="eyebrow">Voice-only mode</p>
          <p className="mt-1 font-display text-2xl" role="status">{statusText}</p>
        </div>
        <Button variant="plain" className="text-sm text-muted-foreground underline underline-offset-4" onClick={() => { voice.stop(); onExit(); }}>Back to typing</Button>
      </div>

      {idle && (
        <p className="mt-4 max-w-xl text-sm text-muted-foreground">
          A live AI voice guide will ask your guide questions one at a time and listen. Your voice is sent to the AI to understand you and uses AI credits while the call is open. Audio is never saved — only the written transcript is added to your session. This call uses the <Link to="/responses" className="underline underline-offset-4">system prompt</Link> saved in this browser.
        </p>
      )}
      {voice.error && <p className="mt-3 text-sm text-destructive" role="alert">{voice.error}</p>}

      <div className="mt-5 flex flex-wrap gap-2">
        {idle ? (
          <Button variant="plain" className="btn-primary" onClick={start}><Mic className="size-4" /> {voice.status === "closed" ? "Start a new call" : "Start talking"}</Button>
        ) : (
          <>
            <Button variant="plain" className="btn-primary" aria-pressed={paused} disabled={voice.status !== "connected"} onClick={togglePause}>
              {paused ? <><Play className="size-4" /> Resume</> : <><Pause className="size-4" /> Pause</>}
            </Button>
            <Button variant="plain" className="btn-ghost" disabled={voice.status === "stopping"} onClick={voice.stop}><PhoneOff className="size-4" /> End and save transcript</Button>
          </>
        )}
        {voice.playbackBlocked && <Button variant="plain" className="btn-ghost" onClick={voice.resumePlayback}><Volume2 className="size-4" /> Play voice</Button>}
      </div>
      {paused && <p className="mt-2 text-xs text-muted-foreground">Your microphone and the guide’s voice are off. The call stays open (and keeps using credits) until you end it.</p>}

      <audio ref={voice.audioRef} className="sr-only" aria-hidden />

      <div className="mt-6">
        <h3 className="text-lg">Transcript</h3>
        <ol className="mt-2 max-h-96 space-y-2 overflow-y-auto" aria-live="polite" aria-label="Voice transcript">
          {lines.map((l, i) => (
            <li key={i} className={`rounded-2xl px-4 py-2 text-sm ${l.role === "me" ? "ml-auto max-w-[85%] bg-card" : "max-w-[85%] border bg-background"}`}>
              <span className="eyebrow mr-2">{l.role === "me" ? "You" : "Zikelato"}</span>{l.text}
            </li>
          ))}
          {!lines.length && <li className="text-sm text-muted-foreground">Words appear here as you both speak.</li>}
        </ol>
      </div>
    </section>
  );
}
