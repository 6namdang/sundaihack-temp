import { describe, expect, it } from "vitest";
import { searchEntries, searchRequestSchema, validMatches } from "@/lib/reflection-search";
import { emptyReflection } from "@/lib/reflection";
import type { PastOrder } from "@/lib/store";

describe("reflection AI search", () => {
  it("requires separate transmission permission", () => {
    const input = { query: "felt connected", entries: [{ id: "a", answers: "Connected" }] };
    expect(searchRequestSchema.safeParse(input).success).toBe(false);
    expect(searchRequestSchema.safeParse({ ...input, consent: false }).success).toBe(false);
    expect(searchRequestSchema.safeParse({ ...input, consent: true }).success).toBe(true);
  });
  it("sends only saved answers and preserves unanswered null values", () => {
    const reflection = { ...emptyReflection(), completed: true, usefulnessComment: "Making helped me connect" };
    const records = [{ order: { idea: "private idea" }, session: { id: "a", messages: [{ photos: ["private photo"], text: "private conversation" }], recap: { keep: "private takeaway" }, reflection } }, { session: { id: "skipped", reflection: { ...reflection, skipped: true } } }] as PastOrder[];
    const entries = searchEntries(records);
    expect(entries).toEqual([{ id: "a", answers: "What helped, or what would you change?: Making helped me connect" }]);
    expect(reflection.presence).toBeNull();
  });
  it("rejects invented IDs, invented evidence, and duplicates", () => {
    const entries = [{ id: "a", answers: "Making helped me connect" }];
    const good = { id: "a", reason: "Making was helpful", evidence: "Making helped" };
    expect(validMatches([good, good, { ...good, id: "other" }, { ...good, evidence: "felt terrible" }], entries)).toEqual([good]);
  });
});