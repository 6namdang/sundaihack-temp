import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { Header } from "@/components/zk/Header";
import { Button } from "@/components/ui/button";
import { SubjectGate, SubjectScene } from "@/components/zk/SubjectScene";
import {
  SLUMPS,
  SUBJECT_KEY,
  isSubject,
  subjectMoves,
  type Subject,
} from "@/lib/tutor/unstuck-tools";
import {
  MAX_PROBLEM,
  MAX_TEXT,
  MAX_TURNS,
  type CheatTactic,
  type StudyLevel,
  type TutorMessage,
} from "@/lib/tutor/policy";
import {
  SCOOPS,
  SCOOP_INFO,
  WALLS,
  WALL_COUNTS_KEY,
  WALL_INFO,
  WALL_SCOOP,
  emptyWallCounts,
  formatWallCounts,
  parseWallCounts,
  type Diagnosis,
  type Scoop,
  type StuckReportResult,
  type UnstuckKind,
  type UnstuckTurnResult,
  type Wall,
  type WallCounts,
} from "@/lib/tutor/unstuck";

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

type Turn = TutorMessage & { id: string; redirected?: boolean; used?: string[] };
type Phase = "form" | "diagnosis" | "chat";
const uid = () => Math.random().toString(36).slice(2, 10);

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

function Study() {
  const [problem, setProblem] = useState("");
  const [level, setLevel] = useState<StudyLevel>("undergrad");
  const [consent, setConsent] = useState(false);
  const [phase, setPhase] = useState<Phase>("form");
  const [diagnosis, setDiagnosis] = useState<Diagnosis | null>(null);
  const [wall, setWall] = useState<Wall>("framing");
  const [scoop, setScoop] = useState<Scoop>("support");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [nextStep, setNextStep] = useState("");
  const [loop, setLoop] = useState(false);
  const [report, setReport] = useState("");
  const [reportBusy, setReportBusy] = useState(false);
  const [copied, setCopied] = useState("");
  const [counts, setCounts] = useState<WallCounts>(emptyWallCounts);
  // "What are you researching?" Null until the student has answered; the gate shows until then.
  const [subject, setSubject] = useState<Subject | null>(null);
  const [gate, setGate] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [turns.length, busy]);
  useEffect(() => () => abortRef.current?.abort(), []);
  useEffect(() => {
    try {
      setCounts(parseWallCounts(window.localStorage.getItem(WALL_COUNTS_KEY)));
    } catch {
      // Storage can be blocked; the mentor view then stays at zero.
    }
    let saved: string | null = null;
    try {
      saved = window.localStorage.getItem(SUBJECT_KEY);
    } catch {
      // Storage can be blocked; the question is then asked on every visit.
    }
    if (isSubject(saved)) setSubject(saved);
    else setGate(true);
  }, []);

  const pickSubject = (value: Subject) => {
    setSubject(value);
    setGate(false);
    try {
      window.localStorage.setItem(SUBJECT_KEY, value);
    } catch {
      // Remembering the subject is optional.
    }
  };

  /** One call to the study route. Every request carries the student's consent. */
  const call = async <T,>(
    kind: UnstuckKind,
    history: Turn[],
    extra: { wrap?: boolean; signal?: AbortSignal } = {},
  ): Promise<T> => {
    const response = await fetch("/api/tutor", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind,
        consent: true,
        problem: problem.trim(),
        level,
        subject: subject ?? "other",
        messages: history.slice(-MAX_TURNS).map(({ role, text }) => ({ role, text })),
        ...(kind === "diagnose" ? {} : { wall, scoop }),
        ...(extra.wrap ? { wrap: true } : {}),
        ...(kind !== "diagnose" && nextStep.trim()
          ? { nextStep: nextStep.trim().slice(0, 400) }
          : {}),
      }),
      ...(extra.signal ? { signal: extra.signal } : {}),
    });
    const payload = (await response.json().catch(() => ({}))) as T & { message?: string };
    if (!response.ok)
      throw new Error(payload.message || "The study guide could not answer right now.");
    return payload;
  };

  const ask = async (history: Turn[], wrap = false) => {
    setBusy(true);
    setError("");
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const payload = await call<UnstuckTurnResult & { tactics?: CheatTactic[] }>("turn", history, {
        wrap,
        signal: controller.signal,
      });
      if (!payload.reply) throw new Error("The study guide could not answer right now.");
      setTurns((current) => [
        ...current,
        {
          id: uid(),
          role: "tutor",
          text: payload.reply,
          redirected: (payload.tactics?.length ?? 0) > 0,
          used: payload.used ?? [],
        },
      ]);
      if (payload.nextStep) setNextStep(payload.nextStep);
      setLoop(payload.loop === true);
    } catch (caught) {
      if (!controller.signal.aborted)
        setError(caught instanceof Error ? caught.message : "Something went wrong.");
    } finally {
      if (abortRef.current === controller) setBusy(false);
    }
  };

  /** Step 1: diagnose the wall before any help is given. */
  const diagnose = async () => {
    if (!problem.trim() || !consent || busy) return;
    setBusy(true);
    setError("");
    const first: Turn = { id: uid(), role: "student", text: problem.trim().slice(0, MAX_TEXT) };
    try {
      const result = await call<Diagnosis>("diagnose", [first]);
      setDiagnosis(result);
      setWall(result.wall);
      setScoop(result.scoop);
      setPhase("diagnosis");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  /** Step 2: the student accepts or overrides the suggestion, then the coaching starts. */
  const begin = () => {
    const first: Turn = { id: uid(), role: "student", text: problem.trim().slice(0, MAX_TEXT) };
    setPhase("chat");
    setTurns([first]);
    try {
      const next = parseWallCounts(window.localStorage.getItem(WALL_COUNTS_KEY));
      next[wall] += 1;
      window.localStorage.setItem(WALL_COUNTS_KEY, JSON.stringify(next));
      setCounts(next);
    } catch {
      // Counting is optional.
    }
    void ask([first]);
  };

  const pickWall = (value: Wall) => {
    setWall(value);
    setScoop(WALL_SCOOP[value].scoop);
  };

  const send = (wrap = false) => {
    const value = text.trim() || (wrap ? "I would like to wrap up." : "");
    if (!value || busy) return;
    const next = [
      ...turns,
      { id: uid(), role: "student" as const, text: value.slice(0, MAX_TEXT) },
    ];
    setTurns(next);
    setText("");
    void ask(next, wrap);
  };

  const writeReport = async () => {
    if (reportBusy || !turns.length) return;
    setReportBusy(true);
    setError("");
    try {
      const result = await call<StuckReportResult>("report", turns);
      setReport(result.text);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong.");
    } finally {
      setReportBusy(false);
    }
  };

  const copy = async (what: string, value: string) => {
    setCopied((await copyText(value)) ? what : `${what}-blocked`);
  };

  const reset = () => {
    abortRef.current?.abort();
    setPhase("form");
    setDiagnosis(null);
    setTurns([]);
    setText("");
    setError("");
    setBusy(false);
    setNextStep("");
    setLoop(false);
    setReport("");
    setCopied("");
  };

  const clearCounts = () => {
    try {
      window.localStorage.removeItem(WALL_COUNTS_KEY);
    } catch {
      // Nothing to clear.
    }
    setCounts(emptyWallCounts());
  };

  const suggestedWhy =
    diagnosis && diagnosis.wall === wall && diagnosis.scoop === scoop
      ? diagnosis.why
      : WALL_SCOOP[wall].scoop === scoop
        ? WALL_SCOOP[wall].why
        : "Your choice.";
  const total = WALLS.reduce((sum, value) => sum + counts[value], 0);
  const most = Math.max(1, ...WALLS.map((value) => counts[value]));

  return (
    <div className="relative min-h-screen">
      <SubjectScene subject={subject ?? "other"} />
      {gate && <SubjectGate onPick={pickSubject} />}
      <div className="relative z-10">
        <Header />
      </div>
      <main id="main" tabIndex={-1} className="relative z-10 mx-auto max-w-3xl px-5 pb-24 pt-6">
        <p className="eyebrow">
          For students and researchers ·{" "}
          <button type="button" className="underline" onClick={() => setGate(true)}>
            {subject ? `${subjectMoves(subject).n} · change subject` : "Choose subject"}
          </button>
        </p>
        <h1 className="mt-3 text-4xl md:text-5xl">Study mode</h1>
        <p className="mt-4 text-muted-foreground">
          Bring a problem you are stuck on. The guide first works out what kind of wall you have
          hit, then asks questions so you find the way through yourself. It can give you a fact you
          could not have worked out. It will not hand over ideas, decisions or answers, or write
          your work.
        </p>
        <p className="mt-3 flex items-start gap-2 text-sm text-muted-foreground">
          <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden />
          Every reply is checked before you see it. If a draft gives too much away, it is rewritten
          as a question.
        </p>

        {phase === "form" && (
          <form
            className="card-soft mt-8 space-y-4 p-5"
            onSubmit={(e) => {
              e.preventDefault();
              void diagnose();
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
                placeholder="For example: my pilot experiment showed nothing and I don't know what to change."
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
              disabled={!problem.trim() || !consent || busy}
            >
              {busy ? "Looking at your wall…" : "Find my wall"}
            </Button>
            {error && (
              <p className="text-sm text-destructive" role="alert">
                {error}
              </p>
            )}
          </form>
        )}

        {phase === "diagnosis" && (
          <section className="card-soft mt-8 space-y-5 p-5" aria-labelledby="wall-heading">
            <div>
              <p className="eyebrow">Before any help</p>
              <h2 id="wall-heading" className="mt-2 text-2xl">
                This looks like {WALL_INFO[wall].label}
              </h2>
              <p className="mt-2">{WALL_INFO[wall].meaning}</p>
              <p className="mt-2 text-muted-foreground">{WALL_INFO[wall].normalising}</p>
            </div>
            <fieldset>
              <legend className="font-medium">Not quite? Pick the wall yourself</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {WALLS.map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={wall === value}
                    onClick={() => pickWall(value)}
                    className={`rounded-full border px-3 py-1.5 text-sm ${wall === value ? "bg-secondary font-medium" : "hover:bg-secondary"}`}
                  >
                    {WALL_INFO[value].label}
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="font-medium">Suggested scoop: {SCOOP_INFO[scoop].label}</legend>
              <p className="mt-1 text-sm text-muted-foreground">{suggestedWhy}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {SCOOPS.map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={scoop === value}
                    onClick={() => setScoop(value)}
                    className={`rounded-full border px-3 py-1.5 text-sm ${scoop === value ? "bg-secondary font-medium" : "hover:bg-secondary"}`}
                  >
                    {SCOOP_INFO[value].label}
                  </button>
                ))}
              </div>
            </fieldset>
            <div className="flex flex-wrap gap-2">
              <Button variant="plain" className="btn-primary" onClick={begin}>
                Start with {SCOOP_INFO[scoop].label}
              </Button>
              <Button variant="plain" className="btn-ghost" onClick={reset}>
                Back
              </Button>
            </div>
          </section>
        )}

        {phase === "chat" && (
          <>
            <p className="mt-8 text-sm text-muted-foreground">
              Wall: {WALL_INFO[wall].label} · Scoop: {SCOOP_INFO[scoop].label}
            </p>
            <ol className="mt-3 space-y-4" aria-label="Study conversation">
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
                    {turn.used && turn.used.length > 0 && (
                      <p className="mt-2 flex flex-wrap gap-1 text-xs text-muted-foreground">
                        <span className="sr-only">The coach reached for:</span>
                        {turn.used.map((label) => (
                          <span key={label} className="rounded-full bg-secondary px-2 py-0.5">
                            {label}
                          </span>
                        ))}
                      </p>
                    )}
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

            {loop && (
              <section className="card-soft mt-6 p-4" aria-live="polite">
                <p className="font-medium">You have permission to stop here.</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  The last few messages are circling. A short break often does more than another
                  question. Write your stuck report first, so the thread is not lost.
                </p>
              </section>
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
                <div className="flex flex-wrap gap-2">
                  <Button variant="plain" className="btn-ghost" onClick={reset}>
                    New problem
                  </Button>
                  <Button
                    variant="plain"
                    className="btn-ghost"
                    onClick={() => send(true)}
                    disabled={busy || turns.length >= MAX_TURNS}
                  >
                    Wrap up with a next step
                  </Button>
                </div>
                <Button
                  variant="plain"
                  className="btn-primary"
                  onClick={() => send()}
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

            <section className="card-soft mt-6 p-4" aria-labelledby="next-step-heading">
              <h2 id="next-step-heading" className="font-medium">
                Your next step
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                One thing small enough to do today, in your words. The guide will not choose it for
                you.
              </p>
              <input
                className="mt-2 w-full rounded-xl border bg-transparent p-3 outline-none"
                maxLength={400}
                placeholder="Not chosen yet"
                aria-label="Your next step"
                value={nextStep}
                onChange={(e) => setNextStep(e.target.value)}
              />
              {nextStep.trim() && (
                <p className="mt-2 text-sm text-muted-foreground">
                  Next time you meet {WALL_INFO[wall].label}, try this on your own before opening
                  the guide: “{WALL_INFO[wall].selfQuestion}”
                </p>
              )}
            </section>

            <section className="card-soft mt-6 p-4" aria-labelledby="report-heading">
              <h2 id="report-heading" className="font-medium">
                Stuck report for your mentor
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                What you tried, where it broke, your question and your next step, written from your
                own messages. Edit it, then copy it into an email or chat.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button
                  variant="plain"
                  className="btn-primary"
                  onClick={() => void writeReport()}
                  disabled={reportBusy || busy}
                >
                  {reportBusy ? "Writing…" : report ? "Rewrite stuck report" : "Write stuck report"}
                </Button>
                {report && (
                  <Button
                    variant="plain"
                    className="btn-ghost"
                    onClick={() => void copy("report", report)}
                  >
                    {copied === "report" ? "Copied" : "Copy"}
                  </Button>
                )}
              </div>
              {report && (
                <textarea
                  aria-label="Stuck report"
                  rows={8}
                  className="mt-3 w-full resize-y rounded-xl border bg-transparent p-3 font-mono text-sm outline-none"
                  value={report}
                  onChange={(e) => setReport(e.target.value)}
                />
              )}
              {copied === "report-blocked" && (
                <p className="mt-2 text-sm text-muted-foreground">
                  Copying was blocked. Select the text and copy it by hand.
                </p>
              )}
            </section>
          </>
        )}

        <details className="mt-10 text-sm">
          <summary className="cursor-pointer font-medium">
            Mentor view: where students got stuck ({total})
          </summary>
          <p className="mt-2 text-muted-foreground">
            Counts of wall types from conversations started in this browser. No messages, names or
            times are kept, and nothing leaves this device.
          </p>
          <ul className="mt-3 space-y-2">
            {WALLS.map((value) => (
              <li key={value}>
                <div className="flex justify-between">
                  <span>{WALL_INFO[value].label}</span>
                  <span className="tabular-nums">{counts[value]}</span>
                </div>
                <div className="mt-1 h-2 rounded-full bg-secondary" aria-hidden>
                  <div
                    className="h-2 rounded-full bg-foreground/60"
                    style={{ width: `${(counts[value] / most) * 100}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              variant="plain"
              className="btn-ghost"
              onClick={() => void copy("counts", formatWallCounts(counts))}
            >
              {copied === "counts" ? "Copied" : "Copy counts"}
            </Button>
            <Button variant="plain" className="btn-ghost" onClick={clearCounts}>
              Clear counts
            </Button>
          </div>
        </details>

        <details className="card-soft mt-4 p-4 text-sm">
          <summary className="cursor-pointer font-medium">
            The coach's playbook: {SLUMPS.length} slumps,{" "}
            {SLUMPS.filter(({ play }) => play.edge).length} of them edge cases
          </summary>
          <p className="mt-2 text-muted-foreground">
            Before each reply the coach opens one of these entries and the moves for your subject.
            They shape its questions; it does not read them out. Each entry says what backs it, and
            says so plainly when nothing does.
          </p>
          {subject && (
            <div className="mt-3 rounded-xl bg-secondary p-3">
              <p className="font-medium">Moves in {subjectMoves(subject).n}</p>
              <ul className="mt-1 list-disc pl-5">
                {subjectMoves(subject).moves.map((move) => (
                  <li key={move}>{move}</li>
                ))}
              </ul>
              {subjectMoves(subject).tools && (
                <p className="mt-1 text-muted-foreground">{subjectMoves(subject).tools}</p>
              )}
            </div>
          )}
          <ul className="mt-3 space-y-2">
            {SLUMPS.map(({ id, play }) => (
              <li key={id} className="rounded-xl border p-3">
                <p className="font-medium">
                  {play.n}
                  {play.edge && <span className="eyebrow ml-2">edge case</span>}
                </p>
                <p>Signs: {play.sign}</p>
                <p>Ask: {play.ask.join(" ")}</p>
                <p>Never: {play.avoid}</p>
                {play.fact_ok && <p>May state: {play.fact_ok}</p>}
                {play.src && <p className="text-muted-foreground">Source: {play.src}</p>}
              </li>
            ))}
          </ul>
        </details>
      </main>
    </div>
  );
}
