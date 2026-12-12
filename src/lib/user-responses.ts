import { reflectionRows } from "./reflection-record";
import { FLAVORS, INTENTS } from "./zikelato";
import type { Msg, Order, PastOrder, Recap, Session } from "./store";

export type ResponseKind = "Arrival" | "Idea" | "Guide" | "Voice" | "Recap" | "Reflection";

export type UserResponseRow = {
  id: string;
  sessionId: string;
  when: number;
  idea: string;
  kind: ResponseKind;
  flavor: string;
  prompt: string;
  response: string;
};

const RECAP_PROMPTS: { key: keyof Recap; label: string }[] = [
  { key: "keep", label: "What I want to remember" },
  { key: "surprised", label: "What surprised me" },
  { key: "next", label: "My next small step" },
];

type Source = { order: Order; session: Session; when: number };

/** Read every saved user answer from the open session and past orders. The open session wins when both exist. */
export function collectUserResponses(current: { order: Order; session: Session | null }, past: PastOrder[]): UserResponseRow[] {
  const byId = new Map<string, Source>();
  for (const entry of past) {
    byId.set(entry.session.id, { order: entry.order, session: entry.session, when: entry.session.createdAt });
  }
  if (current.session) {
    byId.set(current.session.id, { order: current.order, session: current.session, when: current.session.createdAt });
  }
  return [...byId.values()]
    .sort((a, b) => b.when - a.when || a.session.id.localeCompare(b.session.id))
    .flatMap(rowsFor);
}

export function responsesToCsv(rows: UserResponseRow[]): string {
  const header = ["when", "idea", "kind", "flavor", "prompt", "response"];
  const lines = rows.map((row) =>
    [new Date(row.when).toISOString(), row.idea, row.kind, row.flavor, row.prompt, row.response].map(csvCell).join(","),
  );
  return [header.join(","), ...lines].join("\n");
}

function rowsFor(source: Source): UserResponseRow[] {
  const idea = source.order.idea.trim() || "Open exploration";
  const rows: UserResponseRow[] = [];
  const push = (kind: ResponseKind, prompt: string, response: string, flavor = "") => {
    const text = response.trim();
    if (!text) return;
    rows.push({
      id: `${source.session.id}:${rows.length}`,
      sessionId: source.session.id,
      when: source.when,
      idea,
      kind,
      flavor,
      prompt,
      response: text,
    });
  };

  const intent = INTENTS.find((item) => item.id === source.order.intent);
  if (intent) push("Arrival", "What brings you in?", intent.label);
  if (source.order.idea.trim()) push("Idea", "Your idea", source.order.idea.trim());

  let prompt = "";
  for (const message of source.session.messages) {
    if (message.role === "ai") {
      if (message.note?.startsWith("q") || !message.note) prompt = message.text.trim();
      continue;
    }
    const flavor = message.flavor ? FLAVORS[message.flavor].label : "";
    push(message.flavor ? "Guide" : "Voice", prompt || (message.flavor ? "Guide question" : "Voice"), responseText(message), flavor);
    prompt = "";
  }

  const recap = source.session.recap;
  if (recap) {
    const started = recap.started.trim();
    if (started && started !== source.order.idea.trim()) push("Recap", "My starting idea", started);
    for (const field of RECAP_PROMPTS) push("Recap", field.label, recap[field.key]);
  }

  const reflection = source.session.reflection;
  if (reflection?.completed && !reflection.skipped) {
    for (const [question, value] of reflectionRows(reflection)) {
      if (value !== "Not answered") push("Reflection", question, value);
    }
  }

  return rows;
}

function responseText(message: Msg): string {
  const text = message.text.trim();
  const photoNote = message.photos?.length
    ? `${message.photos.length} photo${message.photos.length === 1 ? "" : "s"} attached`
    : message.note?.includes("photo")
      ? message.note
      : "";
  if (text && photoNote) return `${text}\n${photoNote}`;
  return text || photoNote;
}

function csvCell(value: string): string {
  return `"${value.replaceAll('"', '""')}"`;
}
