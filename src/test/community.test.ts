import { describe, expect, it } from "vitest";
import { communityPostSchema } from "@/lib/community";
describe("community publication consent", () => {
  it("requires explicit public sharing consent", () => {
    expect(communityPostSchema.safeParse({ title: "Idea", body: "Make a garden", consent: false }).success).toBe(false);
    expect(communityPostSchema.safeParse({ title: "Idea", body: "Make a garden", consent: true }).success).toBe(true);
  });
  it("rejects private session and reflection fields", () => {
    expect(communityPostSchema.safeParse({ title: "Idea", body: "Make a garden", consent: true, reflection: { agency: 5 } }).success).toBe(false);
  });
});