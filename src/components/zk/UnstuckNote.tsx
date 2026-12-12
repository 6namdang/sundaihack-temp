import { useRef, useState } from "react";
import { ExternalLink, Sparkles } from "lucide-react";
import { askGuide, composeUnstuck, tryLabel, tryQuote, type CitedSource, type UnstuckReply } from "@/lib/unstuck";
import { Button } from "@/components/ui/button";

function hostName(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

/** Structured unstuck guidance: one question, then source cards — not a wall of text. */
export function SourcedGuideReply({ reply }: { reply: UnstuckReply }) {
  const hasTries = reply.sources.length > 0;
  return (
    <article className="card-soft overflow-hidden p-0" aria-labelledby="unstuck-heading">
      <div className="border-b border-dashed bg-secondary/40 px-4 py-3 sm:px-5">
        <div className="flex items-start gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-full border bg-card" aria-hidden>
            <Sparkles className="size-4 text-primary" strokeWidth={1.75} />
          </span>
          <div className="min-w-0">
            <p id="unstuck-heading" className="eyebrow">Get unstuck</p>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              On: <span className="line-clamp-3 text-foreground">“{reply.topic}”</span>
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-4 px-4 py-4 sm:px-5 sm:py-5">
        <div>
          <p className="font-display text-xl leading-snug sm:text-2xl">What step are you in right now?</p>
          <p className="mt-2 text-sm text-muted-foreground">
            {hasTries
              ? "I won't hand you the finished answer. Pick one small move from a real page, try it with your idea, then stop before you're done."
              : "I looked for a page I could cite and didn't find one, so I won't invent a try. Tell me your step in one sentence."}
          </p>
        </div>

        {hasTries && (
          <ul className="grid gap-3 sm:grid-cols-2" aria-label="Sourced tries">
            {reply.sources.map((source, index) => (
              <li key={source.url}>
                <TryCard source={source} label={tryLabel(index)} />
              </li>
            ))}
          </ul>
        )}

        {hasTries && (
          <p className="text-sm text-muted-foreground">After you try one, tell me what happened and which step you're on now.</p>
        )}
      </div>
    </article>
  );
}

function TryCard({ source, label }: { source: CitedSource; label: string }) {
  const host = hostName(source.url);
  return (
    <div className="flex h-full flex-col rounded-2xl border bg-card p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-primary">{label}</p>
      <p className="mt-2 text-sm leading-relaxed">Borrow one move from this page for your own idea. Stop while it's still rough.</p>
      <blockquote className="mt-3 border-l-2 border-primary/30 pl-3 text-sm italic leading-relaxed text-muted-foreground">
        {tryQuote(source)}
      </blockquote>
      <a
        className="btn-ghost mt-4 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border px-3 text-sm font-medium"
        href={source.url}
        target="_blank"
        rel="noopener noreferrer"
      >
        <img src={`https://www.google.com/s2/favicons?domain=${host}&sz=32`} alt="" width={16} height={16} className="size-4 shrink-0" />
        <span className="min-w-0 truncate">{source.title}</span>
        <ExternalLink className="size-3.5 shrink-0 opacity-60" aria-hidden />
      </a>
    </div>
  );
}

/** Ask the guide about whatever the visitor typed, then show the sourced reply. */
export function UnstuckAsk({ interest }: { interest: string }) {
  const [guide, setGuide] = useState<UnstuckReply | null>(null);
  const [looking, setLooking] = useState(false);
  const [error, setError] = useState("");
  const busy = useRef(false);

  const ask = async () => {
    const said = interest.trim();
    if (!said || busy.current) return;
    busy.current = true;
    setLooking(true);
    setError("");
    try {
      setGuide(await askGuide(said));
    } catch {
      setGuide(composeUnstuck(said, []));
      setError("I couldn't reach a source just now, so I won't invent a try.");
    } finally {
      busy.current = false;
      setLooking(false);
    }
  };

  return (
    <div className="mt-4">
      <Button variant="plain" type="button" className="btn-ghost" onClick={ask} disabled={!interest.trim() || looking}>
        {looking ? "Looking up a real source…" : "Help me get unstuck"}
      </Button>
      {error && <p className="mt-2 text-sm text-destructive" role="alert">{error}</p>}
      {guide && <SourcedGuideReply reply={guide} />}
    </div>
  );
}