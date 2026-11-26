import type { AiMode, FlavorId } from "./zikelato";

/** Quick start cards. "Space" uses the slower Connect question set. */
export const QUICK_CHOICES: { id: FlavorId; label: string; line: string }[] = [
  { id: "reflect", label: "Support", line: "Build on what I have" },
  { id: "tinker", label: "Challenge", line: "Push back on my idea" },
  { id: "spark", label: "Surprise", line: "Show me an unexpected angle" },
  { id: "express", label: "Space", line: "Help me pause and notice" },
];
export const QUICK_DEFAULT_AI: AiMode = "together";
export const QUICK_IDEA_MAX = 300;
export const quickFlavorLabel = (f: FlavorId) => QUICK_CHOICES.find((c) => c.id === f)?.label ?? f;
