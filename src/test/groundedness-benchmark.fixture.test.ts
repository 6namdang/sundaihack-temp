import { describe, expect, it } from "vitest";
import { runGroundednessBenchmark, writeBenchmarkReport } from "@/lib/run-groundedness-benchmark";

describe("groundedness benchmark (fixture)", () => {
  it("scores hallucination grounding without network and exports results", async () => {
    const report = await runGroundednessBenchmark("fixture");
    writeBenchmarkReport(report);
    expect(report.summary.cases).toBeGreaterThan(0);
    expect(report.summary.passed).toBeGreaterThanOrEqual(4);
    expect(report.summary.passRate).toBeGreaterThanOrEqual(0.8);
    expect(report.validation.grounding).toContain("Not run");
    expect(report.results.every((row) => !row.grounding)).toBe(true);
    for (const row of report.results) {
      if (row.id === "stuck-no-match") {
        expect(row.reply.sources).toHaveLength(0);
        expect(row.score.pass).toBe(true);
        continue;
      }
      if (row.score.pass) {
        expect(row.reply.sources.length).toBeGreaterThanOrEqual(1);
        expect(row.score.forbidViolations).toEqual([]);
      }
    }
  });
});