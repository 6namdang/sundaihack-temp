import { describe, expect, it } from "vitest";
import { GROUNDEDNESS_CASES } from "@/lib/groundedness-benchmark";
import { summarizeAiEval, unstuckAiEvalSchema, type AiEvalCaseResult } from "@/lib/groundedness-ai-eval.server";
import { composeUnstuck } from "@/lib/unstuck";

describe("groundedness AI eval schema", () => {
  it("accepts a structured judgment", () => {
    const parsed = unstuckAiEvalSchema.parse({
      pass: true,
      relevance: 5,
      pedagogy: 4,
      citationQuality: 4,
      rationale: "Sources match paper prototyping and the reply asks for the step.",
    });
    expect(parsed.pass).toBe(true);
  });
});

describe("summarizeAiEval", () => {
  it("aggregates pass rate and averages", () => {
    const cases: AiEvalCaseResult[] = [
      {
        id: "a",
        durationMs: 10,
        eval: { pass: true, relevance: 5, pedagogy: 4, citationQuality: 4, rationale: "ok" },
      },
      {
        id: "b",
        durationMs: 12,
        eval: { pass: false, relevance: 2, pedagogy: 4, citationQuality: 3, rationale: "off topic" },
      },
    ];
    const summary = summarizeAiEval(cases)!;
    expect(summary.passed).toBe(1);
    expect(summary.evaluated).toBe(2);
    expect(summary.passRate).toBe(0.5);
    expect(summary.avgRelevance).toBe(3.5);
  });
});

describe.runIf(Boolean(process.env.LOVABLE_API_KEY) && process.env.ZIKELATO_BENCHMARK_AI !== "0")(
  "groundedness AI eval (live gateway)",
  () => {
    it("scores a fixture Nike reply via Zikelato AI", async () => {
      const { evaluateUnstuckWithAi } = await import("@/lib/groundedness-ai-eval.server");
      const caseDef = GROUNDEDNESS_CASES.find((item) => item.id === "nike-business")!;
      const reply = composeUnstuck(caseDef.interest, [
        {
          title: "Nike, Inc.",
          url: "https://en.wikipedia.org/wiki/Nike,_Inc.",
          quote: "Nike is an American athletic footwear and apparel corporation.",
        },
      ]);
      const evalResult = await evaluateUnstuckWithAi(caseDef, reply);
      expect(evalResult.relevance).toBeGreaterThanOrEqual(4);
      expect(evalResult.pedagogy).toBeGreaterThanOrEqual(4);
    }, 60_000);
  },
);