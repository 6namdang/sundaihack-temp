import { useEffect, useRef } from "react";
import { createFileRoute, useHydrated, useNavigate } from "@tanstack/react-router";
import { useStore } from "@/lib/store";
import { hasBeenGreeted } from "@/lib/greeting";
import { Header } from "@/components/zk/Header";
import { Arrive, ChooseCup, ChooseFlavors, Review } from "@/components/zk/OrderSteps";
import { Create } from "@/components/zk/Create";
import { RecapView } from "@/components/zk/RecapView";
import { QuickStart } from "@/components/zk/QuickStart";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Zikelato — A creative makerspace, served like gelato" },
      { name: "description", content: "Bring an idea, choose a cup and flavors, and develop it one spoonful at a time with questions and small making activities." },
      { property: "og:title", content: "Zikelato — A creative makerspace, served like gelato" },
      { property: "og:description", content: "Develop ideas through making, unexpected discoveries, and reflection." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  validateSearch: (s: Record<string, unknown>): { flow?: "quick" } => (s["flow"] === "quick" ? { flow: "quick" } : {}),
  component: Index,
});

function Index() {
  const { step } = useStore();
  const quick = Route.useSearch().flow === "quick";
  const hydrated = useHydrated();
  const navigate = useNavigate();
  const greeted = hydrated && hasBeenGreeted();
  const previousStep = useRef(step);
  useEffect(() => {
    if (previousStep.current !== step) {
      document.getElementById("main")?.focus({ preventScroll: true });
      window.scrollTo({ top: 0 });
      previousStep.current = step;
    }
  }, [step]);
  // First visit goes to the sign-in page before anything else.
  useEffect(() => {
    if (hydrated && !greeted) void navigate({ to: "/welcome", replace: true });
  }, [hydrated, greeted, navigate]);

  if (!greeted) {
    return (
      <div className="min-h-screen">
        <Header />
        <main id="main" tabIndex={-1} className="mx-auto max-w-6xl px-5 pb-24 pt-6" />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header />
      <main id="main" tabIndex={-1} className="mx-auto max-w-6xl px-5 pb-24 pt-6">
        {step === "arrive" && (quick ? <QuickStart /> : <Arrive />)}
        {step === "cup" && <ChooseCup />}
        {step === "flavors" && <ChooseFlavors />}
        {step === "review" && <Review />}
        {step === "create" && <Create />}
        {step === "recap" && <RecapView />}
      </main>
    </div>
  );
}
