import { describe, expect, it } from "vitest";
import { quoteAppearsOnPage } from "@/lib/source-verify";

describe("quoteAppearsOnPage", () => {
  it("matches a long prefix from the page body", () => {
    const page = "Intro. Sketch the interface on paper, then have someone try the tasks while you watch. End.";
    const quote = "Sketch the interface on paper, then have someone try the tasks while you watch.";
    expect(quoteAppearsOnPage(page, quote)).toBe(true);
  });

  it("matches a sliding phrase when punctuation differs", () => {
    const page = "Nike is an American athletic footwear and apparel corporation founded as Blue Ribbon Sports.";
    const quote = "American athletic footwear and apparel corporation founded as Blue Ribbon";
    expect(quoteAppearsOnPage(page, quote)).toBe(true);
  });

  it("rejects unrelated quotes", () => {
    expect(quoteAppearsOnPage("A page about buses and shelters in the city.", "Tesla announced electric vehicles.")).toBe(false);
  });
});