import { useRef, useState } from "react";
import { Image as ImageIcon, Mic, MicOff, Sparkles, Video, X } from "lucide-react";
import { useStore, type IdeaMedia } from "@/lib/store";
import { useSpeech } from "@/hooks/use-speech";
import { Button } from "@/components/ui/button";
import { useAccountMedia } from "@/hooks/use-account-media";
import { lovable } from "@/integrations/lovable/index";
import "@lovable.dev/cloud-auth-js/styles.css";

/** Shrinks a photo in the browser so only a small copy is sent for AI help. */
async function toSmallDataUrl(url: string) {
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.src = url;
  await img.decode();
  const scale = Math.min(1, 1024 / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.85);
}

export function IdeaMediaInput() {
  const { order, set } = useStore();
  const media = order.ideaMedia ?? [];
  const fileRef = useRef<HTMLInputElement>(null);
  const [askVoice, setAskVoice] = useState(false);
  const [voiceOk, setVoiceOk] = useState(false);
  const [looking, setLooking] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [consent, setConsent] = useState(false);
  const setIdea = (fn: (idea: string) => string) => set((s) => ({ ...s, order: { ...s.order, idea: fn(s.order.idea) } }));
  const setMedia = (next: IdeaMedia[]) => set((s) => ({ ...s, order: { ...s.order, ideaMedia: next } }));
  const account = useAccountMedia();
  const [signError, setSignError] = useState("");
  const signIn = async (provider: "google" | "lovable") => {
    setSignError("");
    const r = await lovable.auth.signInWithOAuth(provider, { redirect_uri: window.location.origin });
    if (r.error) setSignError("Sign-in didn’t work. Please try again.");
  };
  const useSaved = (url: string, name: string, kind: IdeaMedia["kind"]) => {
    if (media.length >= 4 || media.some((m) => m.url === url)) return;
    setMedia([...media, { url, name, kind }]);
  };
  const speech = useSpeech((t) => setIdea((p) => (p ? p + " " : "") + t));

  const add = (files: FileList | null) => {
    if (!files) return;
    const next = Array.from(files)
      .filter((f) => f.type.startsWith("image/") || f.type.startsWith("video/"))
      .slice(0, 4 - media.length)
      .map((f) => ({ url: URL.createObjectURL(f), name: f.name, kind: f.type.startsWith("video/") ? "video" : "image" }) as IdeaMedia);
    setMedia([...media, ...next]);
    if (account.user) void account.upload(Array.from(files).filter((f) => f.type.startsWith("image/") || f.type.startsWith("video/")));
  };
  const remove = (m: IdeaMedia) => { if (m.url.startsWith("blob:")) URL.revokeObjectURL(m.url); setMedia(media.filter((x) => x.url !== m.url)); };

  const look = async (m: IdeaMedia) => {
    setLooking(m.url); setErrors((e) => ({ ...e, [m.url]: "" })); setNotes((n) => ({ ...n, [m.url]: "" }));
    try {
      const image = await toSmallDataUrl(m.url);
      const res = await fetch("/api/idea-photo", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ consent: true, image }) });
      if (!res.ok || !res.body) {
        const p = (await res.json().catch(() => ({}))) as { message?: string };
        throw new Error(p.message || "AI couldn’t look at the photo right now.");
      }
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let text = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        text += dec.decode(value, { stream: true });
        setNotes((n) => ({ ...n, [m.url]: text }));
      }
      if (!text.trim()) throw new Error("AI didn’t return a description. Your photo is still attached.");
    } catch (e) {
      setErrors((x) => ({ ...x, [m.url]: e instanceof Error ? e.message : "Something went wrong." }));
    } finally { setLooking(null); }
  };

  return (
    <div className="mt-4">
      <p className="text-sm text-muted-foreground">Or show or say it instead:</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <Button variant="plain" className="chip px-4 py-2 text-sm" aria-pressed={speech.listening} onClick={() => (speech.listening ? speech.stop() : voiceOk ? speech.start() : setAskVoice(true))}>
          {speech.listening ? <><MicOff className="size-3.5" /> Stop speaking</> : <><Mic className="size-3.5" /> Say your idea</>}
        </Button>
        <Button variant="plain" className="chip px-4 py-2 text-sm" disabled={media.length >= 4} onClick={() => fileRef.current?.click()}>
          <ImageIcon className="size-3.5" /> Add photo or video
        </Button>
        <input ref={fileRef} type="file" accept="image/*,video/*" multiple className="hidden" aria-label="Add photo or video" onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
      </div>

      {askVoice && !voiceOk && (
        <div className="mt-3 rounded-xl bg-secondary p-3 text-sm">
          Speaking uses your browser’s built-in speech recognition, which may send audio to its provider to transcribe. Your words appear as text you can edit; audio is never stored.
          <div className="mt-2 flex gap-2">
            <Button variant="plain" className="btn-primary px-3 py-1.5 text-sm" onClick={() => { setVoiceOk(true); setAskVoice(false); speech.start(); }}>Allow microphone</Button>
            <Button variant="plain" className="btn-ghost px-3 py-1.5" onClick={() => setAskVoice(false)}>Not now</Button>
          </div>
        </div>
      )}
      {speech.error && <p className="mt-2 text-sm text-destructive" role="alert">{speech.error}</p>}

      <section aria-label="Your account" className="mt-4 rounded-2xl border bg-card p-3 text-sm">
        {account.user ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p>Signed in as {account.user.email}. Photos and videos you add are saved privately so you can reuse them later.</p>
              <Button variant="plain" className="btn-ghost px-3 py-1.5 text-xs" onClick={() => account.signOut()}>Sign out</Button>
            </div>
            {account.items.length > 0 && (
              <ul className="mt-3 flex flex-wrap gap-2" aria-label="Saved in your account">
                {account.items.map((s) => (
                  <li key={s.id} className="w-28 rounded-xl border p-1">
                    {s.kind === "image" ? <img src={s.url} alt={s.name} className="h-20 w-full rounded-lg object-cover" /> : <video src={s.url} className="h-20 w-full rounded-lg bg-muted object-cover" aria-label={s.name} />}
                    <div className="mt-1 flex justify-between gap-1">
                      <Button variant="plain" className="text-xs underline underline-offset-4" disabled={media.length >= 4 || media.some((m) => m.url === s.url)} onClick={() => useSaved(s.url, s.name, s.kind)}>Use</Button>
                      <Button variant="plain" className="text-xs text-muted-foreground underline underline-offset-4" aria-label={`Delete ${s.name} from account`} onClick={() => account.remove(s)}>Delete</Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            {account.error && <p className="mt-2 text-xs text-destructive" role="alert">{account.error}</p>}
          </>
        ) : (
          <>
            <p>Sign in to keep your photos and videos for future sessions, on any device.</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" onClick={() => signIn("google")} className="inline-flex min-h-11 items-center gap-2.5 rounded-full border border-[#747775] bg-[#FFFFFF] px-3 text-sm font-medium text-[#1F1F1F]">
                <svg aria-hidden="true" width="18" height="18" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.930-2.91l-3.86-3c-1.08.72-2.45 1.160-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.490-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>
                Continue with Google
              </button>
              <button type="button" className="lovable-auth-button" onClick={() => signIn("lovable")}>Continue with Lovable</button>
            </div>
            {signError && <p className="mt-2 text-xs text-destructive" role="alert">{signError}</p>}
          </>
        )}
      </section>

      {media.length > 0 && (
        <div className="mt-4 space-y-3">
          <ul className="flex flex-wrap gap-3" aria-label="Your photos and videos">
            {media.map((m) => (
              <li key={m.url} className="w-full max-w-xs rounded-2xl border bg-card p-2">
                <div className="relative">
                  {m.kind === "image" ? (
                    <img src={m.url} alt={`Your idea photo: ${m.name}`} className="h-32 w-full rounded-xl object-cover" />
                  ) : (
                    <video src={m.url} controls className="h-32 w-full rounded-xl bg-muted object-cover" aria-label={`Your idea video: ${m.name}`} />
                  )}
                  <Button variant="plain" aria-label={`Remove ${m.name}`} className="absolute -right-2 -top-2 rounded-full border bg-card p-1" onClick={() => remove(m)}><X className="size-3.5" /></Button>
                </div>
                {m.kind === "video" && <p className="mt-2 flex items-center gap-1 text-xs text-muted-foreground"><Video className="size-3" /> Videos stay attached; AI doesn’t watch them.</p>}
                {m.kind === "image" && (
                  <div className="mt-2">
                    <Button variant="plain" className="chip px-3 py-1.5 text-xs" disabled={!consent || looking !== null} onClick={() => look(m)}>
                      <Sparkles className="size-3.5" /> {looking === m.url ? "Looking…" : "Ask AI what it sees"}
                    </Button>
                    {notes[m.url] && (
                      <div className="mt-2 rounded-xl bg-secondary p-3 text-sm" aria-live="polite">
                        <p>{notes[m.url]}</p>
                        {looking !== m.url && <Button variant="plain" className="mt-2 text-xs underline underline-offset-4" onClick={() => setIdea((p) => (p ? p + "\n" : "") + (notes[m.url] ?? "").trim())}>Add to my idea</Button>}
                      </div>
                    )}
                    {errors[m.url] && <p className="mt-2 text-xs text-destructive" role="alert">{errors[m.url]}</p>}
                  </div>
                )}
              </li>
            ))}
          </ul>
          {media.some((m) => m.kind === "image") && (
            <label className="flex max-w-xl items-start gap-2 text-sm">
              <input type="checkbox" className="mt-1 size-4" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
              <span>Let AI look at a photo when I ask. A smaller copy is sent once to describe it and uses AI credits; nothing is saved.</span>
            </label>
          )}
          <p className="text-xs text-muted-foreground">{account.user ? "New photos and videos are saved privately to your account." : "Photos and videos stay in this browser tab only and are not saved."}</p>
        </div>
      )}
    </div>
  );
}
