import { useRef, useState } from "react";

type SpeechRec = { start: () => void; stop: () => void; continuous: boolean; interimResults: boolean; lang: string; onresult: (e: any) => void; onend: () => void; onerror: (e: any) => void };

export function useSpeech(onText: (t: string) => void) {
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const rec = useRef<SpeechRec | null>(null);
  const supported = typeof window !== "undefined" && !!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);
  const start = () => {
    const Ctor = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!Ctor) return setError("Voice transcription isn’t available in this browser. Try Chrome or Edge, or type instead.");
    const r: SpeechRec = new Ctor();
    r.continuous = true; r.interimResults = false; r.lang = navigator.language || "en-US";
    r.onresult = (e: any) => {
      let t = "";
      for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) t += e.results[i][0].transcript;
      if (t) onText(t.trim());
    };
    r.onerror = (e: any) => setError(e.error === "not-allowed" ? "Microphone access was declined. You can type instead." : "Voice transcription stopped. You can try again or type.");
    r.onend = () => setListening(false);
    rec.current = r; setError(null); r.start(); setListening(true);
  };
  const stop = () => { rec.current?.stop(); setListening(false); };
  return { supported, listening, error, start, stop };
}

