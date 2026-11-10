import { describe, expect, it } from "vitest";
import { communityPostSchema, orderStory } from "@/lib/community";
import type { PastOrder } from "@/lib/store";
describe("community publication consent", () => {
  it("requires explicit public sharing consent", () => {
    expect(communityPostSchema.safeParse({ title: "Idea", body: "Make a garden", consent: false }).success).toBe(false);
    expect(communityPostSchema.safeParse({ title: "Idea", body: "Make a garden", consent: true }).success).toBe(true);
  });
  it("rejects private session and reflection fields", () => {
    expect(communityPostSchema.safeParse({ title: "Idea", body: "Make a garden", consent: true, reflection: { agency: 5 } }).success).toBe(false);
  });
  it("allows a photo-only story without inventing words", () => {
    expect(communityPostSchema.safeParse({ title: "My flavour", body: "", photoPath: "f57e0128-e944-42f9-8e66-25b94666903b/12345678-1234-1234-1234-123456789abc.png", consent: true }).success).toBe(true);
    expect(communityPostSchema.safeParse({ title: "My flavour", body: "", consent: true }).success).toBe(false);
  });
  it("uses only an explicitly chosen past order title and mix, never private answers", () => {
    const draft = orderStory({ order: { idea: "Garden", flavors: ["tinker", "spark"] }, session: { messages: [{ text: "Private" }], reflection: { comment: "Private answer" } } } as PastOrder);
    expect(draft).toEqual({ title: "Garden", flavours: ["tinker", "spark"], body: "", tip: "" });
  });
});