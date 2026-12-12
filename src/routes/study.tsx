import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { Header } from "@/components/zk/Header";
import { Button } from "@/components/ui/button";
import {
  MAX_PROBLEM,
  MAX_TEXT,
  MAX_TURNS,
  type CheatTactic,
  type StudyLevel,
  type TutorMessage,
} from "@/lib/tutor/policy";

export const Route = createFileRoute("/study")({
  head: () => ({
    meta: [
      { title: "Study mode — Zikelato" },
      {
        name: "description",
        content: "A study guide that asks questions so you reach the answer yourself.",
      },
      { property: "og:title", content: "Study mode — Zikelato" },
      {
        property: "og:description",
        content: "A study guide that asks questions so you reach the answer yourself.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Study,
});

type Turn = TutorMessage & { id: string; redirected?: boolean };
const uid = () => Math.random().toString(36).slice(2, 10);

function Study() {
  const [problem, setProblem] = useState("");
  const [level, setLevel] = useState<StudyLevel>("undergrad");
  const [consent, setConsent] = useState(false);
  const [started, setStarted] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [turns.length, busy]);
  useEffect(() => () => abortRef.current?.abort(), []);

  const ask = async (history: Turn[]) => {
    setBusy(true);
    setError("");
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const response = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          consent: true,
          problem: problem.trim(),
          level,
          messages: history.slice(-MAX_TURNS).map(({ role, text }) => ({ role, text })),
        }),
        signal: controller.signal,
      });
      const payload = (await response.json().catch(() => ({}))) as {
        reply?: string;
        tactics?: CheatTactic[];
        message?: string;
      };
      if (!response.ok || !payload.reply)
        throw new Error(payload.message || "The study guide could not answer right now.");
      setTurns((current) => [
        ...current,
        {
          id: uid(),
          role: "tutor",
          text: payload.reply!,
          redirected: (payload.tactics?.length ?? 0) > 0,
        },
      ]);
    } catch (caught) {
      if (!controller.signal.aborted)
        setError(caught instanceof Error ? caught.message : "Something went wrong.");
    } finally {
      if (abortRef.current === controller) setBusy(false);
    }
  };

  const start = () => {
    if (!problem.trim() || !consent) return;
    const first: Turn = { id: uid(), role: "student", text: problem.trim().slice(0, MAX_TEXT) };
    setStarted(true);
    setTurns([first]);
    void ask([first]);
  };

  const send = () => {
    const value = text.trim();
    if (!value || busy) return;
    const next = [
      ...turns,
      { id: uid(), role: "student" as const, text: value.slice(0, MAX_TEXT) },
    ];
    setTurns(next);
    setText("");
    void ask(next);
  };

  const reset = () => {
    abortRef.current?.abort();
    setStarted(false);
    setTurns([]);
    setText("");
    setError("");
    setBusy(false);
  };

  return (
    <div className="min-h-screen">
      <Header />
      <main id="main" tabIndex={-1} className="mx-auto max-w-3xl px-5 pb-24 pt-6">
        <p className="eyebrow">For students and researchers</p>
        <h1 className="mt-3 text-4xl md:text-5xl">Study mode</h1>
        <p className="mt-4 text-muted-foreground">
          Bring a problem you are stuck on. The guide asks one question at a time about what you did
          and what you noticed, so you work out the answer yourself. It will not hand over answers,
          write your work, or solve the problem for you.
        </p>
        <p className="mt-3 flex items-start gap-2 text-sm text-muted-foreground">
          <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden />
          Every reply is checked before you see it. If a draft gives too much away, it is rewritten
          as a question.
        </p>

        {!started ? (
          <form
            className="card-soft mt-8 space-y-4 p-5"
            onSubmit={(e) => {
              e.preventDefault();
              start();
            }}
          >
            <div>
              <label htmlFor="problem" className="font-medium">
                What are you stuck on?
              </label>
              <textarea
                id="problem"
                rows={4}
                maxLength={MAX_PROBLEM}
                className="mt-2 w-full resize-y rounded-xl border bg-transparent p-3 outline-none"
                placeholder="For example: my bread comes out tough and dense."
                value={problem}
                onChange={(e) => setProblem(e.target.value)}
              />
            </div>
            <fieldset>
              <legend className="font-medium">Your level</legend>
              <div className="mt-2 flex gap-4">
                {(["undergrad", "grad"] as const).map((value) => (
                  <label key={value} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="level"
                      value={value}
                      checked={level === value}
                      onChange={() => setLevel(value)}
                    />
                    {value === "undergrad" ? "Undergraduate" : "Graduate"}
                  </label>
                ))}
              </div>
            </fieldset>
            <label className="flex items-start gap-2 text-sm">
              <input
                type="checkbox"
                className="mt-1"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
              />
              Send my problem and messages to the AI study guide. Nothing is saved after you leave
              this page.
            </label>
            <Button
              type="submit"
              variant="plain"
              className="btn-primary"
              disabled={!problem.trim() || !consent}
            >
              Start
            </Button>
          </form>
        ) : (
          <>
            <ol className="mt-8 space-y-4" aria-label="Study conversation">
              {turns.map((turn) => (
                <li
                  key={turn.id}
                  className={turn.role === "student" ? "ml-auto max-w-[85%]" : "max-w-[85%]"}
                >
                  <div
                    className={`rounded-2xl px-4 py-3 ${turn.role === "student" ? "bg-secondary" : "border bg-card"}`}
                  >
                    <p className="sr-only">{turn.role === "student" ? "You" : "Study guide"}:</p>
                    {turn.redirected && <p className="eyebrow mb-1">Let’s work it out together</p>}
                    <p className="whitespace-pre-wrap">{turn.text}</p>
                  </div>
                </li>
              ))}
              {busy && (
                <li className="text-sm text-muted-foreground" aria-live="polite">
                  The guide is thinking…
                </li>
              )}
            </ol>
            <div ref={endRef} />
            {error && (
              <p className="mt-4 text-sm text-destructive" role="alert">
                {error}
              </p>
            )}
            <div className="card-soft focus-within-ring mt-6 p-4">
              <label htmlFor="study-reply" className="sr-only">
                Your reply
              </label>
              <textarea
                id="study-reply"
                rows={3}
                maxLength={MAX_TEXT}
                className="w-full resize-none bg-transparent outline-none"
                placeholder="Answer the question, or explain your thinking…"
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) send();
                }}
              />
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <Button variant="plain" className="btn-ghost" onClick={reset}>
                  New problem
                </Button>
                <Button
                  variant="plain"
                  className="btn-primary"
                  onClick={send}
                  disabled={busy || !text.trim() || turns.length >= MAX_TURNS}
                >
                  Send
                </Button>
              </div>
              {turns.length >= MAX_TURNS && (
                <p className="mt-2 text-xs text-muted-foreground">
                  This conversation is full. Start a new problem to keep going.
                </p>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
