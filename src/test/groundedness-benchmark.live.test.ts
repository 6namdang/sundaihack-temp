import { describe, expect, it } from "vitest";
import { runGroundednessBenchmark, writeBenchmarkReport } from "@/lib/run-groundedness-benchmark";

const runLive = process.env.ZIKELATO_BENCHMARK_MODE === "live";

describe.runIf(runLive)("groundedness benchmark live export", () => {
  it("runs cases against live web lookup and writes results", async () => {
    const report = await runGroundednessBenchmark("live");
    const paths = writeBenchmarkReport(report);
    expect(report.results.length).toBeGreaterThan(0);
    expect(report.summary.passed).toBeGreaterThanOrEqual(4);
    expect(report.validation.grounding).toContain("fetched");
    console.log(
      `Structural: ${report.summary.passed}/${report.summary.cases} (${Math.round(report.summary.passRate * 100)}%)`,
    );
    if (report.summary.groundingPassRate != null) {
      console.log(
        `Grounding: ${report.summary.groundingPassed}/${report.summary.cases} (${Math.round(report.summary.groundingPassRate * 100)}%)`,
      );
    }
    console.log(`Wrote ${paths.jsonPath}`);
    console.log(`Wrote ${paths.csvPath}`);
    console.log(`Wrote ${paths.summaryPath}`);
  }, 120_000);
});