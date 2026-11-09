import { describe, expect, it } from "vitest";

import { AI_MODES, CUP_AI, CUPS } from "@/lib/zikelato";

// The cup step's central claim: a bigger cup means more AI in the conversation.
describe("cup size = amount of AI", () => {
  it("shows a little AI for the small cup, some for medium, a lot for large", () => {
    expect(AI_MODES[CUP_AI.small].amount).toBe("A little AI");
    expect(AI_MODES[CUP_AI.medium].amount).toBe("Some AI");
    expect(AI_MODES[CUP_AI.large].amount).toBe("A lot of AI");
  });

  it("fills one, two then three bars as the cup grows", () => {
    expect(AI_MODES[CUP_AI.small].level).toBe(1);
    expect(AI_MODES[CUP_AI.medium].level).toBe(2);
    expect(AI_MODES[CUP_AI.large].level).toBe(3);
  });

  it("keeps the longer cup for the longer session", () => {
    expect(CUPS.small.activities).toBeLessThan(CUPS.medium.activities);
    expect(CUPS.medium.activities).toBeLessThan(CUPS.large.activities);
  });
});
