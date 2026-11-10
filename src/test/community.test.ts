import { describe, expect, it } from "vitest";
import { communityPostSchema, orderStory, replySchema, profileSchema, filterCommunityStories } from "@/lib/community";
import type { PastOrder } from "@/lib/store";
describe("community publication consent", () => {
  it("groups examples and member stories with the same category filter, examples first", () => {
    const stories = [
      { id: "example", topic: "Creative stories" },
      { id: "member", topic: "Creative stories" },
      { id: "block", topic: "Creative blocks" },
      { id: "progress", topic: "Works in progress" },
    ];
    expect(filterCommunityStories(stories, "All stories").map((story) => story.id)).toEqual(["example", "member", "block", "progress"]);
    expect(filterCommunityStories(stories, "Creative stories").map((story) => story.id)).toEqual(["example", "member"]);
    expect(filterCommunityStories(stories, "Creative blocks").map((story) => story.id)).toEqual(["block"]);
    expect(filterCommunityStories(stories, "Works in progress").map((story) => story.id)).toEqual(["progress"]);
  });
  it("requires public consent and a real post id for replies", () => {
    const reply = { postId: "12345678-1234-4234-8234-123456789abc", body: "I like your Challenge and Support mix.", consent: true };
    expect(replySchema.safeParse(reply).success).toBe(true);
    expect(replySchema.safeParse({ ...reply, consent: false }).success).toBe(false);
    expect(replySchema.safeParse({ ...reply, postId: "maya" }).success).toBe(false);
    expect(replySchema.safeParse({ ...reply, body: " " }).success).toBe(false);
  });
  it("accepts public profile fields without accepting ownership or roles", () => {
    const profile = { displayName: "Maya", bio: "Growing ideas", avatarUrl: "" };
    expect(profileSchema.safeParse(profile).success).toBe(true);
    expect(profileSchema.safeParse({ ...profile, id: "someone-else", role: "admin" }).success).toBe(false);
  });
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
import { communityPostSchema as authorSchema, gelatoAvatar, parseGelatoAvatar, profileSchema as avatarProfileSchema } from "@/lib/community";
describe("post author choice", () => {
  const base = { title: "Idea", body: "Story", consent: true as const };
  it("defaults to posting with profile and accepts anonymous", () => {
    expect(authorSchema.parse(base).anonymous).toBe(false);
    expect(authorSchema.parse({ ...base, anonymous: true }).anonymous).toBe(true);
  });
  it("gelato avatar round-trips the flavour pattern and is a valid profile avatar", () => {
    expect(parseGelatoAvatar(gelatoAvatar(["spark", "express"]))).toEqual(["spark", "express"]);
    expect(avatarProfileSchema.safeParse({ displayName: "Kiki", bio: "", avatarUrl: "gelato:tinker,reflect" }).success).toBe(true);
    expect(parseGelatoAvatar("https://example.com/a.png")).toBeNull();
  });
});
