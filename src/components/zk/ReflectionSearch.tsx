import { useEffect, useRef, useState } from "react";
import { Search, Square, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { PastOrder } from "@/lib/store";
import { matchSchema, searchEntries, validMatches, type SearchMatch } from "@/lib/reflection-search";

export function ReflectionSearch({ records, selected, onResults }: { records: PastOrder[]; selected: string[]; onResults: (matches: SearchMatch[] | null) => void }) {
  const [query, setQuery] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const abort = useRef<AbortController | null>(null);
  useEffect(() => () => abort.current?.abort(), []);
  const scoped = selected.length ? records.filter((entry) => selected.includes(entry.session.id)) : records;
  const scopeKey = scoped.map((entry) => entry.session.id).join(",");
  useEffect(() => { setConsent(false); }, [scopeKey]);
  const search = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!consent || !query.trim() || busy) return;
    const entries = searchEntries(scoped);
    const controller = new AbortController(); abort.current = controller;
    setBusy(true); setStatus("Finding relevant reflections…"); onResults(null);
    try {
      const response = await fetch("/api/reflection-search", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ query, entries, consent: true }), signal: controller.signal });
      if (!response.ok) { const error = await response.json(); throw new Error(error.message || "AI search is unavailable."); }
      const reader = response.body?.getReader();
      if (!reader) throw new Error("No search response received.");
      let buffer = "", received = false; const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        buffer += decoder.decode(value, { stream: !done });
        const lines = buffer.split("\n"); buffer = lines.pop() || "";
        for (const line of lines) {
          if (!line.trim()) continue;
          const item = JSON.parse(line);
          if (item.type === "error") throw new Error(item.message);
          if (item.type === "result") {
            const matches = validMatches(matchSchema.parse({ matches: item.matches }).matches, entries);
            onResults(matches); setStatus(matches.length ? `${matches.length} relevant reflection${matches.length === 1 ? "" : "s"} found.` : "No relevant answers found. All your reflections are still saved."); received = true;
          }
        }
        if (done) break;
      }
      if (!received) throw new Error("AI search ended without a result.");
    } catch (error) { setStatus(controller.signal.aborted ? "Search stopped. Your answers are unchanged." : error instanceof Error ? error.message : "Search could not finish."); }
    finally { setBusy(false); setConsent(false); abort.current = null; }
  };
  return <section className="mt-6 border-y py-5" aria-labelledby="search-reflections-heading">
    <h2 id="search-reflections-heading" className="text-xl">Find a past reflection</h2>
    <form onSubmit={search} className="mt-3 space-y-3">
      <label htmlFor="reflection-query" className="text-sm font-medium">What would you like to find?</label>
      <Input id="reflection-query" value={query} onChange={(event) => setQuery(event.target.value)} maxLength={1000} disabled={busy} placeholder="When did making something help me feel connected?" className="min-h-11" />
      <p className="text-sm text-muted-foreground">Search {scoped.length} {selected.length ? "selected" : "saved"} reflections. AI matching sends your question and these answers to Lovable AI. Photos, session conversations, and takeaways are not sent. Searches use workspace AI credits.</p>
      <label className="flex min-h-11 items-start gap-3 text-sm"><input type="checkbox" className="mt-1 accent-primary" checked={consent} disabled={busy} onChange={(event) => setConsent(event.target.checked)} />Allow these reflection answers to be sent for this AI search.</label>
      <div className="flex flex-wrap gap-3">
        <Button type="submit" variant="plain" className="btn-primary" disabled={!consent || !query.trim() || busy || !scoped.length}><Search />{busy ? "Searching…" : "Search reflections"}</Button>
        {busy ? <Button type="button" variant="plain" className="btn-ghost" onClick={() => abort.current?.abort()}><Square />Stop search</Button> : <Button type="button" variant="plain" className="btn-ghost" onClick={() => { onResults(null); setQuery(""); setStatus(""); setConsent(false); }}><X />Show all reflections</Button>}
      </div>
      <p role="status" className="text-sm">{status}</p>
    </form>
  </section>;
}