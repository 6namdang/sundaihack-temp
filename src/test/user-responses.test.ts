import { describe, expect, it } from "vitest";
import { emptyReflection } from "@/lib/reflection";
import { collectUserResponses, responsesToCsv, type UserResponseRow } from "@/lib/user-responses";
import type { Order, PastOrder, Session } from "@/lib/store";

const order: Order = { intent: "idea", idea: "a neighbourhood tool library", cup: "small", ai: "lead", flavors: ["reflect"] };

function session(partial: Partial<Session> = {}): Session {
  return {
    id: "s1",
    createdAt: 1_700_000_000_000,
    plan: [],
    pos: 0,
    completed: 0,
    round: 0,
    roundStart: 0,
    awaitingNext: false,
    messages: [],
    discoveries: [],
    status: "active",
    usedFlavors: ["reflect"],
    ...partial,
  };
}

describe("collectUserResponses", () => {
  it("pairs each typed answer with its guide question and keeps the idea", () => {
    const rows = collectUserResponses(
      {
        order,
        session: session({
          messages: [
            { id: "q", role: "ai", text: "What matters most to you?", flavor: "reflect", note: "q0" },
            { id: "a", role: "me", text: "Talking with my neighbours", flavor: "reflect" },
            { id: "r", role: "ai", text: "That sounds like it matters to you.", flavor: "reflect" },
          ],
        }),
      },
      [],
    );
    expect(rows.map(brief)).toEqual([
      ["Arrival", "What brings you in?", "I have an idea."],
      ["Idea", "Your idea", "a neighbourhood tool library"],
      ["Guide", "What matters most to you?", "Talking with my neighbours"],
    ]);
    expect(rows[2]?.flavor).toBe("Support");
  });

  it("records voice lines from the previous guide line and never keeps photo addresses", () => {
    const rows = collectUserResponses(
      {
        order: { ...order, intent: null, idea: "" },
        session: session({
          messages: [
            { id: "h", role: "ai", text: "Voice conversation transcript", note: "done" },
            { id: "g", role: "ai", text: "Who could this help?" },
            { id: "v", role: "me", text: "My younger self" },
            { id: "p", role: "me", text: "", photos: ["blob:http://local/secret"], flavor: "express" },
            { id: "n", role: "me", text: "", note: "1 photo(s) not stored", flavor: "tinker" },
          ],
        }),
      },
      [],
    );
    expect(rows.map(brief)).toEqual([
      ["Voice", "Who could this help?", "My younger self"],
      ["Guide", "Guide question", "1 photo attached"],
      ["Guide", "Guide question", "1 photo(s) not stored"],
    ]);
    expect(JSON.stringify(rows)).not.toContain("blob:");
  });

  it("uses the open session instead of an older saved copy and skips unanswered reflections", () => {
    const saved: PastOrder = {
      order,
      savedAt: 2,
      finished: false,
      session: session({ messages: [{ id: "old", role: "me", text: "old answer", flavor: "reflect" }] }),
    };
    const reflection = { ...emptyReflection(), completed: true, agency: 4 as const, usefulnessComment: "Making helped" };
    const rows = collectUserResponses(
      {
        order,
        session: session({
          messages: [{ id: "new", role: "me", text: "newer answer", flavor: "reflect" }],
          recap: { started: order.idea, explored: "Support — 1 spoonful.", keep: "The neighbours", surprised: "", next: "" },
          reflection,
        }),
      },
      [saved],
    );
    expect(rows.map((row) => row.response)).toContain("newer answer");
    expect(rows.map((row) => row.response)).not.toContain("old answer");
    expect(rows.map(brief)).toContainEqual(["Recap", "What I want to remember", "The neighbours"]);
    expect(rows.some((row) => row.kind === "Reflection" && row.response === "Making helped")).toBe(true);
    expect(rows.some((row) => row.response === "Not answered")).toBe(false);
    expect(rows.some((row) => row.prompt === "My starting idea")).toBe(false);
  });

  it("keeps the guide question as the prompt when the reply cites sources", () => {
    const rows = collectUserResponses(
      {
        order,
        session: session({
          messages: [
            { id: "q", role: "ai", text: "What matters most to you?", flavor: "reflect", note: "q0" },
            { id: "a", role: "me", text: "Talking with my neighbours", flavor: "reflect" },
            { id: "r", role: "ai", text: "What step are you in right now?", flavor: "reflect", note: "sourced" },
            { id: "b", role: "me", text: "I am still choosing the first page", flavor: "reflect" },
          ],
        }),
      },
      [],
    );
    expect(rows.filter((row) => row.kind === "Guide").map(brief)).toEqual([
      ["Guide", "What matters most to you?", "Talking with my neighbours"],
      ["Guide", "Guide question", "I am still choosing the first page"],
    ]);
  });

  it("leaves skipped reflections out of the table", () => {
    const rows = collectUserResponses(
      {
        order,
        session: session({ reflection: { ...emptyReflection(), completed: true, skipped: true, comment: "should stay out" } }),
      },
      [],
    );
    expect(rows.some((row) => row.kind === "Reflection")).toBe(false);
  });
});

describe("responsesToCsv", () => {
  it("quotes commas and quotes", () => {
    const row: UserResponseRow = {
      id: "s1:0",
      sessionId: "s1",
      when: Date.UTC(2026, 0, 2),
      idea: "a, library",
      kind: "Guide",
      flavor: "Support",
      prompt: 'Say "hello"',
      response: "one line",
    };
    expect(responsesToCsv([row])).toContain('"a, library"');
    expect(responsesToCsv([row])).toContain('"Say ""hello"""');
  });
});

function brief(row: UserResponseRow): [string, string, string] {
  return [row.kind, row.prompt, row.response];
}
