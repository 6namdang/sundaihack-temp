import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SignInButtons } from "@/components/zk/SignInButtons";
import { LOGO_URL } from "@/components/zk/Header";
import { markGreeted } from "@/lib/greeting";

export const Route = createFileRoute("/welcome")({
  head: () => ({
    meta: [
      { title: "Sign in to keep your ideas — Zikelato" },
      { name: "description", content: "Sign in with Google or Lovable to keep your photos, videos and reflections for future sessions, or skip and look around first." },
      { property: "og:title", content: "Sign in to keep your ideas — Zikelato" },
      { property: "og:description", content: "Keep your photos, videos and reflections for future sessions, on any device — or skip and look around first." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Welcome,
});

function Welcome() {
  const navigate = useNavigate();
  const skip = () => {
    markGreeted();
    void navigate({ to: "/", replace: true });
  };
  const done = () => {
    markGreeted();
    void navigate({ to: "/", replace: true });
  };

  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-5">
        <span className="flex items-center gap-2" aria-label="Zikelato">
          <img src={LOGO_URL} alt="Zikelato" className="h-12 w-auto" />
        </span>
        <span className="hidden rounded-full border border-dashed px-3 py-1 text-xs text-muted-foreground sm:inline">
          Prototype · prepared responses
        </span>
      </header>

      <main id="main" tabIndex={-1} className="mx-auto max-w-2xl px-5 pb-24 pt-10">
        <p className="eyebrow">Before you start</p>
        <h1 className="mt-3 text-5xl leading-[1.05] md:text-6xl">
          Sign in to keep <span className="text-primary">what you make</span>
        </h1>
        <p className="mt-6 text-lg text-muted-foreground">
          Your photos, videos and reflections stay with your account, so you can pick your idea up again
          on any device. Nothing is uploaded until you add a photo or video.
        </p>

        <section aria-label="Sign in" className="card-soft mt-8 p-6">
          <p className="text-sm font-medium">Sign in with your Google account</p>
          <SignInButtons onDone={done} />
          <p className="mt-4 text-xs text-muted-foreground">
            You can sign out again at any time, and delete anything you saved.
          </p>
        </section>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button variant="plain" className="btn-ghost" onClick={skip}>
            Skip for now <ArrowRight className="size-4" />
          </Button>
          <p className="text-sm text-muted-foreground">Or look around first — you can sign in later.</p>
        </div>
      </main>
    </div>
  );
}
