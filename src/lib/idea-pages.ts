/** Browser-local idea pages: mood board notes/colours, vector sketch strokes, to-dos. No raw images stored. */
export type MoodItem = { id: string; kind: "note" | "colour"; text: string } | { id: string; kind: "sketch"; text: string; strokes: Stroke[] };
export type Stroke = { color: string; points: [number, number][]; brush?: "pen" | "pencil" | "marker" | "watercolour"; width?: number; opacity?: number; pressures?: number[] };
export type Todo = { id: string; text: string; done: boolean; startDate?: string | undefined; endDate?: string | undefined; reminderAt?: string | undefined; reminderDismissedAt?: string | undefined };
export type JournalEntry = { id: string; title: string; body: string; stage: "idea" | "exploring" | "making" | "complete"; createdAt: string; updatedAt: string };
export type IdeaPages = { mood: MoodItem[]; strokes: Stroke[]; todos: Todo[]; entries: JournalEntry[] };

const KEY = "zikelato-idea-pages-v1";
export const emptyPages = (): IdeaPages => ({ mood: [], strokes: [], todos: [], entries: [] });
export function journalProgress(entries: JournalEntry[]) {
  return { total: entries.length, completed: entries.filter((entry) => entry.stage === "complete").length };
}

export function starterTodos(idea: string): Todo[] {
  const what = idea.trim() || "your idea";
  return [
    `Write one sentence about ${what}`,
    "Make a rough first version in 15 minutes",
    "Show it to one person and note their reaction",
  ].map((text, i) => ({ id: `s${i}`, text, done: false }));
}

export function loadPages(idea: string): IdeaPages {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...emptyPages(), ...JSON.parse(raw) };
  } catch { /* ignore */ }
  return { ...emptyPages(), todos: starterTodos(idea) };
}

export function savePages(p: IdeaPages) {
  try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* full */ }
}

export function progress(todos: Todo[]) {
  return todos.length ? Math.round((todos.filter((t) => t.done).length / todos.length) * 100) : 0;
}

export function pinSketch(pages: IdeaPages, id: string): IdeaPages {
  if (!pages.strokes.length) return pages;
  return { ...pages, mood: [...pages.mood, { id, kind: "sketch", text: "My sketch", strokes: pages.strokes.map((s) => ({ ...s, ...(s.pressures ? { pressures: [...s.pressures] } : {}), points: s.points.map(([x, y]) => [x, y]) })) }] };
}
