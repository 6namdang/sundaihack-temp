import { describe, expect, it } from "vitest";
import { AI_CUP, CUP_AI, FLAVORS, FLAVOR_IDS, activityText, flavorPercentages, addFlavor, fitFlavors, maxFlavors, planRound } from "@/lib/zikelato";

describe("cup / AI colour pairing", () => {
  it("small pairs with You lead, medium with Explore together, large with AI first", () => {
    expect([CUP_AI.small, CUP_AI.medium, CUP_AI.large]).toEqual(["lead", "together", "first"]);
  });
  it("each AI mode points back at the same cup", () => {
    expect([AI_CUP.lead, AI_CUP.together, AI_CUP.first]).toEqual(["small", "medium", "large"]);
  });
});

describe("cup capacity", () => {
  it("allows all four flavors before choosing a cup", () => {
    expect(addFlavor(["tinker", "reflect", "spark"], "express", null)).toEqual(FLAVOR_IDS);
  });
  it("starts four flavors at 25 percent each", () => {
    expect(flavorPercentages(FLAVOR_IDS).map((part) => part.percent)).toEqual([25, 25, 25, 25]);
  });
  it("selected mixes always total 100 percent", () => {
    expect(flavorPercentages(["tinker", "reflect", "spark"]).map((part) => part.percent)).toEqual([34, 33, 33]);
  });
  it("offers only one short question for every flavor and mode", () => {
    for (const flavor of FLAVOR_IDS) for (const mode of ["lead", "together", "first"] as const) for (const index of [0, 1, 2]) {
      const question = activityText({ flavor, index }, "A long idea", mode);
      expect(question.split("?")).toHaveLength(2);
      expect(question.split(/\s+/).length).toBeLessThanOrEqual(12);
    }
  });
  it("small/medium/large hold 1/2/3 flavors", () => {
    expect([maxFlavors("small"), maxFlavors("medium"), maxFlavors("large")]).toEqual([1, 2, 3]);
  });
  it("refuses a flavor beyond capacity", () => {
    expect(addFlavor(["tinker"], "spark", "small")).toEqual(["tinker"]);
    expect(addFlavor(["tinker"], "spark", "medium")).toEqual(["tinker", "spark"]);
  });
  it("trims flavors when the cup shrinks", () => {
    expect(fitFlavors(["tinker", "spark", "reflect"], "medium")).toEqual(["tinker", "spark"]);
  });
  it("larger cups plan more activities", () => {
    expect(planRound(["tinker"], "small", 0).length).toBeLessThan(planRound(["tinker", "spark"], "medium", 0).length);
  });
  it("names the flavors Challenge, Support, Surprise and Connect", () => {
    expect(FLAVOR_IDS.map((f) => FLAVORS[f].label)).toEqual(["Challenge", "Support", "Surprise", "Connect"]);
  });
  it("keeps each tagline as one plain instruction", () => {
    expect(FLAVOR_IDS.map((f) => FLAVORS[f].tagline)).toEqual(["Challenges your idea.", "Supports you with leading questions.", "Asks random questions.", "Leads you out and back."]);
  });
  it("explains each flavor in one short detail line", () => {
    for (const f of FLAVOR_IDS) {
      const words = FLAVORS[f].detail.split(/\s+/);
      expect(words.length).toBeGreaterThan(8);
      expect(words.length).toBeLessThanOrEqual(20);
    }
  });
});
