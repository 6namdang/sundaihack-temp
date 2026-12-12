import { Link } from "@tanstack/react-router";
import { useStore } from "@/lib/store";

export const LOGO_URL = "https://zikelato.com/brand/zikelato-transparent.png";

export function Header() {
  const { newOrder, go } = useStore();
  return (
    <header className="no-print mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-5">
      <Link to="/" onClick={() => go("arrive")} className="flex items-center gap-2 rounded-lg" aria-label="Zikelato home">
        <img src={LOGO_URL} alt="Zikelato" className="h-12 w-auto" />
      </Link>
      <nav className="flex flex-wrap items-center gap-2 text-sm" aria-label="Main">
        <span className="hidden rounded-full border border-dashed px-3 py-1 text-xs text-muted-foreground sm:inline">Prototype · sourced tries</span>
        <Link to="/orders" className="rounded-full px-3 py-2 hover:bg-secondary">My ideas</Link>
        <Link to="/responses" className="rounded-full px-3 py-2 hover:bg-secondary">Responses</Link>
        <Link to="/idea" className="rounded-full px-3 py-2 hover:bg-secondary">Creative journal</Link>
        <Link to="/community" className="rounded-full px-3 py-2 hover:bg-secondary">Community</Link>
        <Link to="/study" className="rounded-full px-3 py-2 hover:bg-secondary">Study mode</Link>
        <Link to="/" onClick={newOrder} className="btn-ghost">New idea</Link>
      </nav>
    </header>
  );
}

export function StepTrail({ current }: { current: number }) {
  const labels = ["Start", "Flavors", "Cup · how much AI helps", "Review", "Create", "Recap"];
  return (
    <ol className="mb-10 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground" aria-label="Progress">
      {labels.map((l, i) => (
        <li key={l} aria-current={i === current ? "step" : undefined} className={i === current ? "text-foreground" : ""}>
          <span className="mr-1 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
          {l}
        </li>
      ))}
    </ol>
  );
}
