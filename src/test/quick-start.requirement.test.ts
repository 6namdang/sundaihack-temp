import { describe, it, expect, beforeEach } from "vitest";
import { withContext, splitContext } from "@/lib/idea-context";
import { QUICK_DEFAULT_AI, QUICK_CHOICES } from "@/lib/quick-start";
import { startTest, markTest, startAgainTest, readLog } from "@/lib/test-log";

describe("Quick start uses Explore together unless changed", () => {
  it("The default AI help level for Quick start is Explore together", () => {
    expect(QUICK_DEFAULT_AI).toBe("together");
  });
  it("Quick start offers Support, Challenge, Surprise and Connect", () => {
    expect(QUICK_CHOICES.map((c) => c.label)).toEqual(["Support", "Challenge", "Surprise", "Connect"]);
  });
});

describe("Optional context is appended to the idea", () => {
  it("All three fields produce the Context line after the idea", () => {
    expect(withContext("A zine", { for: "my students", medium: "paper", limit: "30 minutes" }))
      .toBe("A zine\n\nContext — for: my students; medium: paper; limit: 30 minutes");
  });
  it("Empty fields leave the idea unchanged", () => {
    expect(withContext("A zine", { for: "", medium: " ", limit: "" })).toBe("A zine");
  });
  it("The context can be read back without duplicating", () => {
    const s = splitContext(withContext("A zine", { for: "a client", medium: "", limit: "" }));
    expect(s).toEqual({ base: "A zine", ctx: { for: "a client", medium: "", limit: "" } });
  });
});

describe("Test sessions record step timing without idea text", () => {
  beforeEach(() => localStorage.clear());
  it("A quick session records its flow, the furthest step and start again", () => {
    startTest("quick");
    markTest("idea_entered");
    markTest("flavor_chosen");
    startAgainTest();
    const [e] = readLog();
    expect(e?.flow).toBe("quick");
    expect(e?.last_step_reached).toBe("flavor_chosen");
    expect(e?.clicked_start_again).toBe(true);
    expect(typeof e?.idea_entered).toBe("number");
    expect(JSON.stringify(e)).not.toContain("idea_text");
  });
});
