import { mkdirSync, writeFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { join } from "node:path";
import { BENCHMARK_SEARCH_FIXTURES } from "./benchmark-fixtures";
import {
  benchmarkReportToCsv,
  benchmarkSummaryCsv,
  GROUNDEDNESS_CASES,
  scoreReply,
  summarizeReport,
  validationNotes,
  type BenchmarkReport,
  type CaseResult,
} from "./groundedness-benchmark";
import { evaluateBenchmarkWithAi, shouldRunAiEval } from "./groundedness-ai-eval.server";
import { verifyCitedSources } from "./source-verify";
import { composeUnstuck } from "./unstuck";
import { handleUnstuck } from "./unstuck.server";
import { pickSearchHits } from "./unstuck-sources";

const ORIGIN = process.env.ZIKELATO_BENCHMARK_ORIGIN ?? "http://localhost:8080";
const OUT_DIR = process.env.ZIKELATO_BENCHMARK_OUT ?? join(process.cwd(), "benchmark-results");

export type BenchmarkMode = "fixture" | "live";

export function resolveBenchmarkMode(): BenchmarkMode {
  const raw = process.env.ZIKELATO_BENCHMARK_MODE?.toLowerCase();
  if (raw === "live") return "live";
  return "fixture";
}

export function shouldVerifyLiveGrounding(): boolean {
  return process.env.ZIKELATO_BENCHMARK_VERIFY !== "0";
}

function gitSha(): string | null {
  try {
    return execSync("git rev-parse --short HEAD", { encoding: "utf8" }).trim() || null;
  } catch {
    return null;
  }
}

async function readUnstuckLive(interest: string) {
  const response = await handleUnstuck(
    new Request(`${ORIGIN}/api/unstuck`, {
      method: "POST",
      headers: { origin: ORIGIN, "content-type": "application/json" },
      body: JSON.stringify({ interest }),
    }),
  );
  const data = (await response.json()) as { topic?: string; message?: string; sources?: unknown[] };
  if (!response.ok || typeof data.message !== "string" || typeof data.topic !== "string") {
    throw new Error(typeof data.message === "string" ? data.message : `HTTP ${response.status}`);
  }
  const sources = Array.isArray(data.sources)
    ? data.sources.filter(
        (item): item is { title: string; url: string; quote: string } =>
          Boolean(item && typeof item === "object" && "title" in item && "url" in item && "quote" in item),
      )
    : [];
  return { topic: data.topic, message: data.message, sources };
}

function readUnstuckFixture(caseId: string, interest: string) {
  const hits = BENCHMARK_SEARCH_FIXTURES[caseId] ?? [];
  const picked = pickSearchHits(interest, hits);
  const sources = picked.map((hit) => ({ title: hit.title, url: hit.url, quote: hit.snippet }));
  return composeUnstuck(interest, sources);
}

export async function runGroundednessBenchmark(mode: BenchmarkMode = resolveBenchmarkMode()): Promise<BenchmarkReport> {
  const verifyLive = mode === "live" && shouldVerifyLiveGrounding();
  const results: CaseResult[] = [];
  for (const caseDef of GROUNDEDNESS_CASES) {
    const started = Date.now();
    try {
      const reply =
        mode === "live"
          ? await readUnstuckLive(caseDef.interest)
          : readUnstuckFixture(caseDef.id, caseDef.interest);
      const minSources = caseDef.minSources ?? 1;
      const grounding = !verifyLive
        ? undefined
        : reply.sources.length
          ? await verifyCitedSources(reply.sources)
          : { pass: minSources === 0, sources: [] };
      results.push({
        id: caseDef.id,
        interest: caseDef.interest,
        durationMs: Date.now() - started,
        reply,
        score: scoreReply(caseDef, reply),
        grounding,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      results.push({
        id: caseDef.id,
        interest: caseDef.interest,
        durationMs: Date.now() - started,
        reply: { topic: caseDef.interest, message: "", sources: [] },
        score: scoreReply(caseDef, { topic: "", message: "", sources: [] }),
        error: message,
      });
    }
    if (mode === "live") await new Promise((resolve) => setTimeout(resolve, 2_500));
  }

  const ranAt = new Date().toISOString();
  const runAi = shouldRunAiEval();
  const ai = runAi
    ? await evaluateBenchmarkWithAi(
        results.map((row) => ({
          id: row.id,
          caseDef: GROUNDEDNESS_CASES.find((item) => item.id === row.id)!,
          reply: row.reply,
        })),
      )
    : undefined;
  const aiSkipped = !runAi
    ? process.env.ZIKELATO_BENCHMARK_AI === "0"
      ? "ZIKELATO_BENCHMARK_AI=0"
      : "LOVABLE_API_KEY not set"
    : undefined;
  return {
    kind: "zikelato-groundedness",
    version: 1,
    ranAt,
    mode,
    origin: mode === "live" ? ORIGIN : "fixture://deterministic",
    gitSha: gitSha(),
    summary: summarizeReport(results),
    validation: validationNotes(mode, verifyLive, Boolean(ai?.summary), aiSkipped),
    ai,
    results,
  };
}

export function writeBenchmarkReport(report: BenchmarkReport): { jsonPath: string; csvPath: string; summaryPath: string } {
  mkdirSync(OUT_DIR, { recursive: true });
  const stamp = report.ranAt.replace(/[:.]/g, "-");
  const mode = report.mode;
  const jsonPath = join(OUT_DIR, `groundedness-${mode}-${stamp}.json`);
  const csvPath = join(OUT_DIR, `groundedness-${mode}-${stamp}.csv`);
  const summaryPath = join(OUT_DIR, `groundedness-${mode}-${stamp}-summary.csv`);
  writeFileSync(jsonPath, `${JSON.stringify(report, null, 2)}\n`, "utf8");
  writeFileSync(csvPath, `${benchmarkReportToCsv(report)}\n`, "utf8");
  writeFileSync(summaryPath, `${benchmarkSummaryCsv(report)}\n`, "utf8");
  writeFileSync(join(OUT_DIR, `groundedness-${mode}-latest.json`), `${JSON.stringify(report, null, 2)}\n`, "utf8");
  writeFileSync(join(OUT_DIR, `groundedness-${mode}-latest.csv`), `${benchmarkReportToCsv(report)}\n`, "utf8");
  return { jsonPath, csvPath, summaryPath };
}