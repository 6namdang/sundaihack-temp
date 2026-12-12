import { describe, expect, it } from "vitest";
import { anchorMatchesTitle, isDistractingTitle, pickSearchHits, relevantTo } from "@/lib/unstuck-sources";
import { interestAnchors, interestWords } from "@/lib/unstuck";
import { BENCHMARK_SEARCH_FIXTURES } from "@/lib/benchmark-fixtures";

describe("pickSearchHits", () => {
  it("rejects homonyms and single-word generic titles for Nike", () => {
    const interest = "how Nike became a shoe business";
    const words = interestWords(interest);
    const anchors = interestAnchors(interest);
    const picked = pickSearchHits(interest, BENCHMARK_SEARCH_FIXTURES["nike-business"]!);
    expect(picked.map((hit) => hit.title)).toEqual(["Nike, Inc."]);
    expect(relevantTo({ title: "Want", url: "https://en.wikipedia.org/wiki/Want", snippet: "x".repeat(50) }, interest, words, anchors)).toBe(false);
    expect(
      relevantTo(
        { title: "Nike (mythology)", url: "https://en.wikipedia.org/wiki/Nike_(mythology)", snippet: "x".repeat(50) },
        interest,
        words,
        anchors,
      ),
    ).toBe(false);
    expect(isDistractingTitle("Want", anchors, words)).toBe(true);
    expect(anchorMatchesTitle("Zine Tseng", "zine")).toBe(false);
    expect(anchorMatchesTitle("Zine culture", "zine")).toBe(true);
  });

  it("prefers a multi-word bus stop guide over Paper or Model", () => {
    const picked = pickSearchHits("a paper model of a bus stop for my neighborhood", BENCHMARK_SEARCH_FIXTURES["paper-bus-stop"]!);
    expect(picked[0]?.title).toBe("Paper prototyping");
    expect(picked.some((hit) => /^paper$/i.test(hit.title))).toBe(false);
  });

  it("picks multi-word zine and recipe guides", () => {
    const picked = pickSearchHits("a zine about my grandmother's recipes", BENCHMARK_SEARCH_FIXTURES["grandmother-zine"]!);
    expect(picked.length).toBeGreaterThanOrEqual(1);
    expect(picked.every((hit) => hit.title.split(/\s+/).length >= 2)).toBe(true);
  });
});