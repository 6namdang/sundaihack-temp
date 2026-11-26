import { ChevronDown } from "lucide-react";
import { useStore, type Step } from "@/lib/store";
import { AI_MODES, FLAVORS } from "@/lib/zikelato";
import { splitContext } from "@/lib/idea-context";
import { quickFlavorLabel } from "@/lib/quick-start";

const NAMES = ["Idea", "Flavor", "AI help", "Next step", "What I made"];

/** Slim trail of the user's own choices; filled steps can be clicked to edit. */
export function ProgressTrail({ current, quick = false, large = false }: { current: number; quick?: boolean; large?: boolean }) {
  const { order, session, go } = useStore();
  const base = splitContext(order.idea).base.trim();
  const words = base.split(/\s+/).filter(Boolean);
  const f = order.flavors[0];
  const made = session?.recap?.keep?.trim() || session?.discoveries[0];
  const items: { value: string | null; dot?: string | undefined; to: Step }[] = [
    { value: words.length ? words.slice(0, 4).join(" ") + (words.length > 4 ? "…" : "") : null, to: "arrive" },
    { value: f ? (quick ? quickFlavorLabel(f) : FLAVORS[f].label) + (order.flavors.length > 1 ? ` +${order.flavors.length - 1}` : "") : null, dot: f ? FLAVORS[f].dot : undefined, to: quick ? "arrive" : "flavors" },
    { value: order.ai && current >= 2 ? AI_MODES[order.ai].label : null, to: quick ? "arrive" : "cup" },
    { value: session ? `${session.completed} done` : null, to: "create" },
    { value: made ? made.split(/\s+/).slice(0, 4).join(" ") + "…" : session?.recap ? "My recap" : null, to: "recap" },
  ];
  const list = (
    <ol className={`flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center ${large ? "sm:gap-3" : "sm:gap-1"}`}>
      {items.map((it, i) => {
        const filled = it.value !== null && i !== current;
        const label = <><span className="text-muted-foreground">{NAMES[i]}:</span> {it.dot && <span aria-hidden="true" className={`inline-block size-2.5 rounded-full ${it.dot}`} />} <span className="font-medium">{it.value ?? "—"}</span></>;
        const cls = `inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3 ${large ? "py-2 text-base" : "text-xs"}`;
        return (
          <li key={NAMES[i]} aria-current={i === current ? "step" : undefined} className="flex items-center gap-1">
            {filled ? (
              <button type="button" onClick={() => go(it.to)} className={`${cls} bg-card hover:bg-secondary`} aria-label={`Edit ${NAMES[i]}: ${it.value}`}>{label}</button>
            ) : (
              <span className={`${cls} ${i === current ? "border-primary bg-secondary" : "border-dashed text-muted-foreground"}`}>{label}</span>
            )}
            {i < items.length - 1 && <span aria-hidden="true" className="hidden text-muted-foreground sm:inline">→</span>}
          </li>
        );
      })}
    </ol>
  );
  return (
    <nav aria-label="Your progress" className={large ? "card-soft mb-10 p-5 sm:p-6" : "mb-6"}>
      {large && <h2 className="mb-3 font-display text-xl">How your idea moved</h2>}
      <details className="sm:hidden">
        <summary className="flex min-h-11 cursor-pointer items-center gap-1 text-sm">Step {current + 1} of 5 · {NAMES[current]} <ChevronDown className="size-4" aria-hidden="true" /></summary>
        <div className="mt-2">{list}</div>
      </details>
      <div className="hidden sm:block">{list}</div>
    </nav>
  );
}
