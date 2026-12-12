// Zikelato prototype: content, rules and prepared (non-AI) responses.

export type FlavorId = "tinker" | "reflect" | "spark" | "express";
export type CupSize = "small" | "medium" | "large";
export type AiMode = "lead" | "together" | "first";
export type Intent = "idea" | "stuck" | "exploring" | null;

export const CUPS: Record<CupSize, { label: string; flavors: number; activities: number; blurb: string }> = {
  small: { label: "Small", flavors: 1, activities: 3, blurb: "A short exploration." },
  medium: { label: "Medium", flavors: 2, activities: 4, blurb: "A deeper exploration." },
  large: { label: "Large", flavors: 3, activities: 6, blurb: "A longer exploration." },
};

export type ModeColor = { label: string; oneLine: string; blurb: string; amount: string; level: 1 | 2 | 3; fill: string; soft: string; bg: string; dot: string; border: string; outline: string };

export const AI_MODES: Record<AiMode, ModeColor> = {
  lead: { label: "You lead", oneLine: "AI asks one question", blurb: "AI asks; you develop the possibilities.", amount: "A little AI", level: 1, fill: "var(--lead)", soft: "var(--lead-soft)", bg: "bg-lead-soft", dot: "bg-lead", border: "border-lead/55", outline: "outline-lead" },
  together: { label: "Explore together", oneLine: "AI offers two directions", blurb: "AI asks and offers possibilities when useful.", amount: "Some AI", level: 2, fill: "var(--together)", soft: "var(--together-soft)", bg: "bg-together-soft", dot: "bg-together", border: "border-together/55", outline: "outline-together" },
  first: { label: "AI first", oneLine: "AI drafts one version", blurb: "AI provides a starting point for you to question and reshape.", amount: "A lot of AI", level: 3, fill: "var(--first)", soft: "var(--first-soft)", bg: "bg-first-soft", dot: "bg-first", border: "border-first/55", outline: "outline-first" },
};

/** Colour-coded pairing shown on the cup step: small = You lead, medium = Explore together, large = AI first. */
export const CUP_AI: Record<CupSize, AiMode> = { small: "lead", medium: "together", large: "first" };
/** The same pairing read from the AI side. */
export const AI_CUP: Record<AiMode, CupSize> = { lead: "small", together: "medium", first: "large" };

export const INTENTS: { id: Exclude<Intent, null>; label: string }[] = [
  { id: "idea", label: "I have an idea." },
  { id: "stuck", label: "I’m stuck." },
  { id: "exploring", label: "I’m just exploring." },
];

export const FLAVORS: Record<FlavorId, { label: string; tagline: string; detail: string; fill: string; soft: string; bg: string; dot: string }> = {
  tinker: { label: "Challenge", tagline: "Challenges your idea.", detail: "The guide pushes back on what you said and asks you to test one small change.", fill: "var(--tinker)", soft: "var(--tinker-soft)", bg: "bg-tinker-soft", dot: "bg-tinker" },
  reflect: { label: "Support", tagline: "Supports you with leading questions.", detail: "The guide asks one question at a time so you can find what matters to you.", fill: "var(--reflect)", soft: "var(--reflect-soft)", bg: "bg-reflect-soft", dot: "bg-reflect" },
  spark: { label: "Surprise", tagline: "Asks random questions.", detail: "The guide throws in odd angles — objects, places, other fields — to jog something new.", fill: "var(--spark)", soft: "var(--spark-soft)", bg: "bg-spark-soft", dot: "bg-spark" },
  express: { label: "Connect", tagline: "Leads you out and back.", detail: "You connect with yourself, people and the real world, learn from it, then bring it back to your idea.", fill: "var(--express)", soft: "var(--express-soft)", bg: "bg-express-soft", dot: "bg-express" },
};
export const FLAVOR_IDS = Object.keys(FLAVORS) as FlavorId[];

/** Maximum distinct flavors a cup can hold. */
export function maxFlavors(cup: CupSize | null): number {
  return cup ? CUPS[cup].flavors : 4;
}

/** Add a flavor if there is room; ignores duplicates. */
export function addFlavor(list: FlavorId[], f: FlavorId, cup: CupSize | null): FlavorId[] {
  if (list.includes(f) || list.length >= maxFlavors(cup)) return list;
  return [...list, f];
}

/** Trim flavors when the cup shrinks. */
export function fitFlavors(list: FlavorId[], cup: CupSize | null): FlavorId[] {
  return list.slice(0, maxFlavors(cup));
}

type Activity = { kind: "question" | "make" | "observe" | "experiment"; text: string; example: string; starter: string; offline: string };

const A: Record<FlavorId, Activity[]> = {
  tinker: [
    { kind: "make", text: "Make the roughest possible version of {idea} in five minutes — a sketch, a paper model, a list. What did you make?", example: "Someone exploring a reading app folded a paper phone and drew three screens on it.", starter: "Here’s a starting point: a single-page version with only one button. What would that button do?", offline: "Grab paper and tape. Build a model you could hold in one hand." },
    { kind: "experiment", text: "Change one thing about your first version. What happens when you remove the part you like most?", example: "Removing the timer from a cooking idea turned it into a calmer, mood-based recipe tool.", starter: "Try this: cut it in half. Keep only the first half of the experience.", offline: "Take your model and remove one piece. Notice what still works." },
    { kind: "observe", text: "Show your version to someone (or imagine their face). Where did they hesitate?", example: "A friend paused at the word ‘journal’ — it felt like homework to them.", starter: "A likely hesitation point is the very first step. What would a stranger misunderstand?", offline: "Hand it to someone nearby and stay silent. Watch for one pause." },
  ],
  reflect: [
    { kind: "question", text: "When you think about {idea}, what part do you care about most — and why that part?", example: "One visitor realised they cared less about the garden app and more about talking with their neighbours.", starter: "A possible core: the feeling of being understood. Does that fit, or is it something else?", offline: "Walk for ten minutes with the question in mind. Note one word when you return." },
    { kind: "question", text: "Who would be disappointed if this never existed? Describe them in a sentence.", example: "‘My younger self, who never found a club that matched her interests.’", starter: "Maybe it’s someone a few steps behind you on the same path. Who comes to mind?", offline: "Write a short letter to that person. You don’t have to send it." },
    { kind: "observe", text: "Look back at what you’ve shared. What keeps showing up?", example: "The word ‘slow’ appeared three times in one person’s answers.", starter: "From here it seems like care and pace keep returning. Is that accurate?", offline: "Circle repeated words in your notes." },
  ],
  spark: [
    { kind: "experiment", text: "Pick an object within reach. How could {idea} borrow one quality from it?", example: "A stapler suggested ‘satisfying, final click’ — so the app got a clear moment of completion.", starter: "Try a lighthouse: steady, visible from far away, only active when needed. What would that mean here?", offline: "Pick three random objects in a room. Pair each with your idea." },
    { kind: "question", text: "Imagine {idea} as a place. What kind of place is it, and what’s the first thing you notice inside?", example: "‘A late-night laundromat — warm, humming, strangers waiting together.’", starter: "Perhaps a train station: comings, goings, schedules. Does that spark anything?", offline: "Visit a café or park and notice what that place does well." },
    { kind: "make", text: "Combine your idea with something from a totally different field — cooking, sports, music. Describe the mash-up.", example: "Studying + relay races became a study group that passes a ‘baton’ of notes.", starter: "What if your idea worked like a recipe — ingredients, steps, tasting along the way?", offline: "Flip through a magazine and stop on a random page. Connect it." },
  ],
  express: [
    { kind: "question", text: "What feeling sits underneath {idea}? Name it as precisely as you can.", example: "Not ‘happy’ but ‘the relief of finally being allowed to rest.’", starter: "It could be curiosity mixed with impatience. Does that feel close?", offline: "Hum or move the feeling for thirty seconds before naming it." },
    { kind: "make", text: "Turn that feeling into something: three colors, a shape, a photo, or a short sound. What did you make?", example: "Someone photographed a half-open door to capture ‘almost ready’.", starter: "Start with a color: if this feeling were a color, it might be a warm dusk orange. Yours?", offline: "Draw the feeling with your non-dominant hand." },
    { kind: "observe", text: "Look at what you made. What does it say that your words didn’t?", example: "The drawing was much messier than the description — they were more anxious than they admitted.", starter: "Often what we make is bolder than what we say. Is yours?", offline: "Pin it somewhere visible and look at it tomorrow." },
  ],
};

const REPLIES: Record<FlavorId, string[]> = {
  tinker: ["That’s a real thing you can poke at now.", "Good — the rough edges are where the learning is.", "Interesting. That change tells you something about what’s essential."],
  reflect: ["That sounds like it matters to you.", "There’s something honest in that.", "Thanks for naming it — it gives the idea a centre."],
  spark: ["That’s an unexpected pairing — worth keeping.", "Oh, that connection opens a new door.", "Nice. Unusual combinations are often where ideas come alive."],
  express: ["That’s a precise feeling to work with.", "What you made carries a lot.", "There’s a mood in that worth holding onto."],
};

export type PlannedActivity = { flavor: FlavorId; index: number };

/** Build the plan for one round. Total activities depends on cup, spread across flavors. */
export function planRound(flavors: FlavorId[], cup: CupSize, round: number): PlannedActivity[] {
  const total = CUPS[cup].activities;
  const out: PlannedActivity[] = [];
  for (let i = 0; i < total; i++) {
    const flavor = flavors[i % flavors.length]!;
    const n = Math.floor(i / flavors.length) + round;
    out.push({ flavor, index: n % A[flavor].length });
  }
  return out;
}

export function flavorPercentages(flavors: FlavorId[]): { flavor: FlavorId; percent: number }[] {
  return flavors.map((flavor, i) => ({ flavor, percent: Math.floor(100 / flavors.length) + (i < 100 % flavors.length ? 1 : 0) }));
}

const QUESTIONS: Record<FlavorId, string[]> = {
  tinker: ["What small version could you make?", "What one thing could you change?", "Where might someone get stuck?"],
  reflect: ["What matters most to you?", "Who could this help?", "What keeps coming up?"],
  spark: ["What could you borrow from a nearby object?", "What place does your idea remind you of?", "What other idea could you combine it with?"],
  express: ["What feeling would you like to share?", "What color fits that feeling?", "What do you notice in what you made?"],
};
const STARTERS: Record<FlavorId, string[]> = {
  tinker: ["Start with a simple sketch.", "Try removing one part.", "Think about the first step."],
  reflect: ["A starting thought: helping someone feel understood.", "Think of someone you know.", "Look for a repeated word in your notes."],
  spark: ["Look at an object within reach.", "Think of a familiar place.", "Try a connection with music or cooking."],
  express: ["Start with a feeling such as calm or curiosity.", "Think of a color you like.", "Take a moment to look at your work."],
};
export function activityText(p: PlannedActivity, _idea: string, _mode: AiMode) {
  return QUESTIONS[p.flavor][p.index] ?? QUESTIONS[p.flavor][0] ?? "What do you notice?";
}
export const activityStarter = (p: PlannedActivity) => STARTERS[p.flavor][p.index] ?? "Take your time.";
export const activityExample = (p: PlannedActivity) => A[p.flavor][p.index]?.example ?? "";
export const activityOffline = (p: PlannedActivity) => A[p.flavor][p.index]?.offline ?? "Take a moment to think.";

/** Actionable hint for the current question, tied to the member's idea when they have one. */
export function activityHintFor(p: PlannedActivity, idea: string): { action: string; fiction: string } {
  const offline = activityOffline(p);
  const starter = activityStarter(p);
  const short = idea.trim().replace(/\s+/g, " ").split(/\s+/).slice(0, 10).join(" ");
  const action = short ? `For “${short}”: ${offline} ${starter}` : `${offline} ${starter}`;
  return { action, fiction: activityExample(p) };
}
export const activityKind = (p: PlannedActivity) => A[p.flavor][p.index]?.kind ?? "question";

const FOLLOW_UPS: Record<FlavorId, string> = {
  tinker: "What is one small thing you could change to test it?",
  reflect: "Why does that matter to you?",
  spark: "What else could you pair it with?",
  express: "What feeling do you want someone else to get from it?",
};

/** Prepared reply in a clear order: react to the answer, reflect it back, ask one follow-up, then the next step. */
const EXPLORE: Record<FlavorId, string[]> = {
  tinker: ["Another angle: what is the smallest version you could test in five minutes?", "And what would break first if you pushed it harder?"],
  reflect: ["Another angle: who else would care about this, and why?", "And what would you lose if the idea disappeared tomorrow?"],
  spark: ["Another angle: mix it with something from a totally different place — a kitchen, a forest, a game.", "And what if you flipped it — what is the opposite version?"],
  express: ["Another angle: what colour, sound or texture matches how this idea feels?", "And who would you most want to show it to first?"],
};

export function preparedReply(p: PlannedActivity, said: string, hasPhoto: boolean, mode: AiMode) {
  const words = said.trim().split(/\s+/).filter(Boolean);
  const parts: string[] = [];
  if (!words.length) parts.push(hasPhoto ? "Thanks for the photo — it’s saved with your notes." : "No words needed this time.");
  else if (words.length < 4) parts.push(`“${words.join(" ")}” is a good start. Can you add a little more detail?`);
  else {
    const snippet = words.slice(0, 12).join(" ") + (words.length > 12 ? "…" : "");
    parts.push(REPLIES[p.flavor][p.index % 3]!, `So for you: “${snippet}”`);
  }
  if (hasPhoto && words.length) parts.push("Your photo is saved with your notes.");
  if (mode === "lead") {
    // Small cup: short and direct — one reaction, one question.
    const first = parts[0]!;
    return `${first} Next: ${FOLLOW_UPS[p.flavor]}`;
  }
  parts.push(`Next, think about this: ${FOLLOW_UPS[p.flavor]}`);
  if (mode === "together") parts.push("Tip: try saying it again in half the words.");
  if (mode === "first") {
    // Large cup: the guide explores more — extra angles to wander through.
    parts.push(...EXPLORE[p.flavor]);
  }
  parts.push("When you’re ready, take the next spoonful.");
  return parts.join(" ");
}

export function tastePreview(f: FlavorId, _idea: string) {
  return A[f][0]?.example ?? "";
}

export const HELP_QUESTIONS = [
  { q: "What would feel good today?", options: [{ label: "Getting my hands busy", f: "tinker" }, { label: "Slowing down to think", f: "reflect" }, { label: "Being surprised", f: "spark" }, { label: "Letting a feeling out", f: "express" }] },
  { q: "Where is your idea right now?", options: [{ label: "Clear, but untested", f: "tinker" }, { label: "Fuzzy, not sure why it matters", f: "reflect" }, { label: "Feels a bit stale", f: "spark" }, { label: "More mood than plan", f: "express" }] },
] as const;

export function recommend(answers: FlavorId[]): FlavorId {
  const count: Partial<Record<FlavorId, number>> = {};
  answers.forEach((f) => (count[f] = (count[f] ?? 0) + 1));
  return answers.reduce((best, f) => ((count[f] ?? 0) > (count[best] ?? 0) ? f : best), answers[answers.length - 1]!);
}

export const WHY: Record<FlavorId, string> = {
  tinker: "You mentioned wanting to make and test — Challenge keeps pushing you to test it.",
  reflect: "You mentioned wanting time to think — Support walks you through with leading questions.",
  spark: "You mentioned wanting something fresh — Surprise asks random questions for new angles.",
  express: "You mentioned feelings and mood — Connect leads you out to the real world and back.",
};
