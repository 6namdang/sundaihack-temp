// Lightweight user-test timing. Browser-only, no personal data and no idea text.
export const TEST_LOG_KEY = "zk_test_log";
const ACTIVE_KEY = "zk_test_active";
export const TEST_MARKS = ["idea_entered", "flavor_chosen", "level_chosen", "create_clicked", "result_shown", "recap_reached"] as const;
export type TestMark = (typeof TEST_MARKS)[number];
export type TestEntry = { id: string; flow: "quick" | "full"; started_at: number; last_step_reached: string; clicked_start_again: boolean } & Partial<Record<TestMark, number>>;

const ok = () => typeof window !== "undefined" && !!window.localStorage;
export function readLog(): TestEntry[] {
  if (!ok()) return [];
  try { return JSON.parse(localStorage.getItem(TEST_LOG_KEY) || "[]") as TestEntry[]; } catch { return []; }
}
const write = (l: TestEntry[]) => localStorage.setItem(TEST_LOG_KEY, JSON.stringify(l));
const active = () => (ok() ? localStorage.getItem(ACTIVE_KEY) : null);
function update(fn: (e: TestEntry) => TestEntry) {
  const id = active();
  if (!id) return;
  write(readLog().map((e) => (e.id === id ? fn(e) : e)));
}

/** Opens an entry for this flow unless one is already running; a fresh untouched entry switches flow. */
export function startTest(flow: "quick" | "full") {
  if (!ok()) return;
  const cur = readLog().find((e) => e.id === active());
  if (cur && (cur.flow === flow || TEST_MARKS.some((m) => cur[m] !== undefined))) return;
  const log = cur ? readLog().filter((e) => e.id !== cur.id) : readLog();
  const entry: TestEntry = { id: Math.random().toString(36).slice(2, 10), flow, started_at: Date.now(), last_step_reached: "start", clicked_start_again: false };
  write([...log, entry]);
  localStorage.setItem(ACTIVE_KEY, entry.id);
}
/** Records the first time a step happens (ms since the session started). */
export function markTest(m: TestMark) {
  if (!ok()) return;
  update((e) => (e[m] !== undefined ? e : { ...e, [m]: Date.now() - e.started_at, last_step_reached: m }));
}
export function startAgainTest() {
  if (!ok()) return;
  update((e) => ({ ...e, clicked_start_again: true }));
  localStorage.removeItem(ACTIVE_KEY);
}
export function clearLog() {
  if (!ok()) return;
  localStorage.removeItem(TEST_LOG_KEY);
  localStorage.removeItem(ACTIVE_KEY);
}
export function toCsv(log: TestEntry[]): string {
  const cols = ["flow", ...TEST_MARKS, "last_step_reached", "clicked_start_again"] as const;
  return [cols.join(","), ...log.map((e) => cols.map((c) => String((e as Record<string, unknown>)[c] ?? "")).join(","))].join("\n");
}
