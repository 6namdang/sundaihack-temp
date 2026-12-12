import { describe, expect, it } from "vitest";
import { composeUnstuck } from "@/lib/unstuck";
import { GROUNDEDNESS_CASES, scoreReply, summarizeReport, benchmarkReportToCsv, validationNotes } from "@/lib/groundedness-benchmark";

describe("groundedness benchmark scoring", () => {
  it("passes a well-sourced Nike reply and rejects Want", () => {
    const nikeCase = GROUNDEDNESS_CASES.find((item) => item.id === "nike-business")!;
    const good = composeUnstuck(nikeCase.interest, [
      { title: "Nike, Inc.", url: "https://en.wikipedia.org/wiki/Nike,_Inc.", quote: "Nike is an American athletic footwear and apparel corporation founded as Blue Ribbon Sports." },
    ]);
    expect(scoreReply(nikeCase, good).pass).toBe(true);

    const bad = composeUnstuck(nikeCase.interest, [
      { title: "Want", url: "https://en.wikipedia.org/wiki/Want", quote: "Want is a philosophical term discussed across unrelated fields and contexts for many years." },
    ]);
    expect(scoreReply(nikeCase, bad).pass).toBe(false);
    expect(scoreReply(nikeCase, bad).forbidViolations).toContain("Want");
  });

  it("allows honest abstention when minSources is 0", () => {
    const caseDef = GROUNDEDNESS_CASES.find((item) => item.id === "stuck-no-match")!;
    const reply = composeUnstuck(caseDef.interest, []);
    expect(scoreReply(caseDef, reply).pass).toBe(true);
  });

  it("exports CSV rows", () => {
    const results = [
      {
        id: "demo",
        interest: "paper prototyping",
        durationMs: 12,
        reply: composeUnstuck("paper prototyping", [
          { title: "Paper guide", url: "https://example.com/paper", quote: "Sketch the interface on paper and test with a friend watching." },
        ]),
        score: scoreReply(GROUNDEDNESS_CASES[0]!, composeUnstuck("paper", [])),
      },
    ];
    const report = {
      kind: "zikelato-groundedness" as const,
      version: 1 as const,
      ranAt: new Date(0).toISOString(),
      mode: "fixture" as const,
      origin: "fixture://deterministic",
      gitSha: "abc",
      summary: summarizeReport(results),
      validation: validationNotes("fixture", false, false, "LOVABLE_API_KEY not set"),
      results,
    };
    expect(benchmarkReportToCsv(report)).toContain("demo");
    expect(benchmarkReportToCsv(report)).toContain("https://example.com/paper");
  });
});