import { describe, expect, it } from "vitest";
import { addFlavor, fitFlavors, maxFlavors, planRound } from "@/lib/zikelato";

describe("cup capacity", () => {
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
});
