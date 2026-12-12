import { useRef, useState } from "react";
import { askGuide, composeUnstuck, type CitedSource } from "@/lib/unstuck";
import { Button } from "@/components/ui/button";

export function UnstuckNote({ message, sources }: { message: string; sources: CitedSource[] }) {
  return (
    <div className="card-soft mt-6 p-5">
      <p className="whitespace-pre-wrap leading-relaxed">{message}</p>
      {sources.length > 0 && (
        <ul className="mt-4 space-y-3 border-t pt-4" aria-label="Sources">
          {sources.map((source) => (
            <li key={source.url}>
              <a className="underline underline-offset-4" href={source.url} target="_blank" rel="noopener noreferrer">{source.title}</a>
              <p className="mt-1 text-sm text-muted-foreground">“{source.quote}”</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Ask the guide about whatever the visitor typed, then show the sourced reply. */
export function UnstuckAsk({ interest }: { interest: string }) {
  const [guide, setGuide] = useState<{ message: string; sources: CitedSource[] } | null>(null);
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
      {guide && <UnstuckNote message={guide.message} sources={guide.sources} />}
    </div>
  );
}
