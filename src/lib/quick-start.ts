import type { AiMode, FlavorId } from "./zikelato";

/** Quick start cards, named after the four flavors. */
export const QUICK_CHOICES: { id: FlavorId; label: string; line: string }[] = [
  { id: "reflect", label: "Support", line: "Ask me leading questions" },
  { id: "tinker", label: "Challenge", line: "Push back on my idea" },
  { id: "spark", label: "Surprise", line: "Ask me random questions" },
  { id: "express", label: "Connect", line: "Help me notice what's around me" },
];
export const QUICK_DEFAULT_AI: AiMode = "together";
export const QUICK_IDEA_MAX = 300;
export const quickFlavorLabel = (f: FlavorId) => QUICK_CHOICES.find((c) => c.id === f)?.label ?? f;
