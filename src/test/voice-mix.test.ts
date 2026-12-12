import { describe, expect, it } from "vitest";
import { addCaption } from "@/components/zk/VoiceMix";
import { stripOrder } from "@/lib/store";
import { mixInstructions, parseMixContext } from "@/lib/live-relay.server";

describe("voice-only mode", () => {
  it("joins fragments from the same speaker and starts a new row on speaker change", () => {
    let l = addCaption([], "ai", "Hello");
    l = addCaption(l, "ai", " there.");
    l = addCaption(l, "me", "Hi");
    expect(l).toEqual([{ role: "ai", text: "Hello there." }, { role: "me", text: "Hi" }]);
  });
  it("puts the guide questions into the spoken instructions in order", () => {
    const text = mixInstructions(parseMixContext({ idea: "a zine", flavors: ["Challenge"], help: "You lead", questions: ["First?", "Second?"] }));
    expect(text).toContain("1. First?\n2. Second?");
    expect(text).toContain("Starting idea: a zine");
  });
  it("uses a saved prompt and keeps its line breaks", () => {
    const text = mixInstructions(parseMixContext({ idea: "a zine {{questions}}", instructions: "Line one\nOnly this idea: {{idea}}" }));
    expect(text).toBe("Line one\nOnly this idea: a zine questions");
  });
  it("drops blank prompt overrides and keeps the built-in guide", () => {
    const text = mixInstructions(parseMixContext({ idea: "a zine", instructions: "   " }));
    expect(text).toContain("You are Zikelato");
    expect(text).toContain("Starting idea: a zine");
  });
});

describe("idea media", () => {
  it("is never saved with the order", () => {
    const o = stripOrder({ intent: null, idea: "x", cup: null, ai: null, flavors: [], ideaMedia: [{ url: "blob:1", name: "a.jpg", kind: "image" }] });
    expect(o).not.toHaveProperty("ideaMedia");
  });
});
