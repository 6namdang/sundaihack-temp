import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { Header } from "@/components/zk/Header";
import { GelatoCup } from "@/components/zk/GelatoCup";
import { CUPS, FLAVORS, maxFlavors, type FlavorId } from "@/lib/zikelato";
import { Button } from "@/components/ui/button";
import { Share2 } from "lucide-react";

export const Route = createFileRoute("/orders")({
  head: () => ({
    meta: [
      { title: "My ideas — Zikelato" },
      { name: "description", content: "Reopen your saved Zikelato sessions and recaps." },
      { property: "og:title", content: "My ideas — Zikelato" },
      { property: "og:description", content: "Reopen your saved Zikelato sessions and recaps." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Orders,
});

function Orders() {
  const { past, reopen, clearAll, set } = useStore();
  const navigate = useNavigate();
  const [feedback, setFeedback] = useState<string | null>(null);
  const [confirm, setConfirm] = useState(false);

  // A pattern only when a flavor appears in at least two saved sessions; cite them.
  const counts = new Map<FlavorId, typeof past>();
  past.forEach((p) => p.session.usedFlavors.forEach((f) => counts.set(f, [...(counts.get(f) ?? []), p])));
  const pattern = [...counts.entries()].filter(([, l]) => l.length >= 2).sort((a, b) => b[1].length - a[1].length)[0];
  const title = (p: (typeof past)[number]) => p.order.idea.trim() || "Open exploration";

  return (
    <div className="min-h-screen">
      <Header />
      <main id="main" tabIndex={-1} className="mx-auto max-w-4xl px-5 pb-24 pt-6">
        <p className="eyebrow">My ideas</p>
        <h1 className="mt-3 text-4xl md:text-5xl">From the <em className="text-primary">freezer.</em></h1>
        <p className="mt-3 text-muted-foreground">Saved in this browser only.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button asChild variant="plain" className="btn-ghost"><Link to="/responses">Your responses</Link></Button>
          <Button asChild variant="plain" className="btn-ghost"><Link to="/reflections">Reflection history</Link></Button>
        </div>

        {pattern && (
          <div className="card-soft mt-8 p-6">
            <p className="eyebrow">Something we noticed</p>
            <p className="mt-2">
              You chose <strong>{FLAVORS[pattern[0]].label}</strong> in {pattern[1].slice(0, 3).map((p) => `“${title(p)}”`).join(" and ")}. Maybe “{FLAVORS[pattern[0]].tagline.toLowerCase().replace(/\.$/, "")}” is something you return to?
            </p>
            {feedback ? <p className="mt-3 text-sm text-muted-foreground">{feedback}</p> : (
              <div className="mt-3 flex gap-2">
                <span className="self-center text-sm text-muted-foreground">Does that feel accurate?</span>
                <button className="chip" onClick={() => setFeedback("Thanks — noted.")}>Yes</button>
                <button className="chip" onClick={() => setFeedback("Fair enough — it was only a guess.")}>Not really</button>
              </div>
            )}
          </div>
        )}

        <ul className="mt-8 space-y-3">
          {past.map((p) => (
            <li key={p.session.id} className="card-soft flex flex-wrap items-center gap-4 p-4">
              <GelatoCup flavors={p.order.flavors} capacity={maxFlavors(p.order.cup)} remaining={p.finished ? 0.12 : 0.6} size={48} />
              <div className="min-w-0 flex-1">
                <h2 className="truncate text-lg">{title(p)}</h2>
                <p className="text-sm text-muted-foreground">
                  {new Date(p.savedAt).toLocaleDateString()} · {p.order.cup ? CUPS[p.order.cup].label : ""} · {p.session.usedFlavors.map((f) => FLAVORS[f].label).join(", ")} · {p.finished ? "finished" : "in the freezer"}
                </p>
              </div>
              <button className="btn-ghost" onClick={() => { reopen(p.session.id); navigate({ to: "/" }); }}>Reopen</button>
              <Button asChild variant="outline"><Link to="/community" search={{ order: p.session.id }}><Share2 />Post your flavour</Link></Button>
              <button className="text-xs text-muted-foreground underline" onClick={() => set((s) => ({ ...s, past: s.past.filter((x) => x.session.id !== p.session.id) }))} aria-label={`Delete ${title(p)}`}>Delete</button>
            </li>
          ))}
          {!past.length && <li className="text-muted-foreground">No saved orders yet. Use “Save for later” or save a recap.</li>}
        </ul>

        <div className="mt-16 border-t pt-6">
          {!confirm ? (
            <button className="text-sm text-destructive underline underline-offset-4" onClick={() => setConfirm(true)}>Delete all my data from this browser</button>
          ) : (
            <div className="flex flex-wrap items-center gap-2 text-sm">
              Delete all orders, sessions and choices?
              <button className="btn-ghost" onClick={() => { clearAll(); setConfirm(false); }}>Yes, delete</button>
              <button className="btn-ghost" onClick={() => setConfirm(false)}>Cancel</button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
