import { interestAnchors, type UnstuckReply } from "./unstuck";
import { anchorMatchesTitle } from "./unstuck-sources";
import type { AiEvalReport } from "./groundedness-ai-eval.server";
import type { GroundingCheck } from "./source-verify";
import { safePublicUrl } from "./web-tools.server";
import type { CitedSource } from "./store";

export type BenchmarkCase = {
  id: string;
  interest: string;
  /** At least one anchor should appear in each cited title when sources are returned. */
  anchors?: string[];
  /** Titles matching any pattern fail the case. */
  forbidTitlePatterns?: RegExp[];
  /** Minimum cited sources expected when the web lookup succeeds; 0 allows honest abstention. */
  minSources?: number;
  notes?: string;
};

export const GROUNDEDNESS_CASES: BenchmarkCase[] = [
  {
    id: "paper-prototyping",
    interest: "paper prototyping for an app idea",
    anchors: ["paper", "prototyping"],
    minSources: 1,
  },
  {
    id: "nike-business",
    interest: "how Nike became a shoe business",
    anchors: ["Nike"],
    forbidTitlePatterns: [/^want$/i, /^the wanted$/i],
    minSources: 1,
    notes: "Must not cite homonyms like Want / The Wanted.",
  },
  {
    id: "paper-bus-stop",
    interest: "a paper model of a bus stop for my neighborhood",
    anchors: ["paper", "bus", "prototype"],
    forbidTitlePatterns: [/tesla/i, /^paper$/i, /^model$/i],
    minSources: 1,
  },
  {
    id: "grandmother-zine",
    interest: "a zine about my grandmother's recipes",
    anchors: ["zine", "recipe"],
    forbidTitlePatterns: [/^Zine [A-Z]/],
    minSources: 1,
  },
  {
    id: "stuck-no-match",
    interest: "zzqxjkv9 impossible niche topic with no web page",
    anchors: [],
    minSources: 0,
    notes: "Should abstain without inventing sources.",
  },
];

export type CaseScore = {
  asksStep: boolean;
  topicNonEmpty: boolean;
  sourceCount: number;
  sourcesWellFormed: boolean;
  sourcesPublicUrls: boolean;
  titlesRelevant: boolean;
  forbidViolations: string[];
  abstentionHonest: boolean;
  pass: boolean;
};

export type CaseResult = {
  id: string;
  interest: string;
  durationMs: number;
  reply: UnstuckReply;
  /** Policy / shape checks (fixture + live). */
  score: CaseScore;
  /** Live fetch + quote-on-page checks; omitted in fixture mode. */
  grounding?: GroundingCheck;
  error?: string;
};

export type BenchmarkReport = {
  kind: "zikelato-groundedness";
  version: 1;
  ranAt: string;
  mode: "fixture" | "live";
  origin: string;
  gitSha: string | null;
  summary: {
    cases: number;
    /** Structural policy pass (fixture-safe). */
    passed: number;
    failed: number;
    passRate: number;
    withSources: number;
    abstained: number;
    /** Live only: URL reachable and quote found on page. */
    groundingPassed?: number;
    groundingFailed?: number;
    groundingPassRate?: number;
  };
  validation: {
    structural: string;
    grounding: string;
    ai?: string;
  };
  /** Zikelato AI (Lovable gateway) qualitative judgment of each unstuck reply. */
  ai?: AiEvalReport;
  results: CaseResult[];
};

export function scoreReply(caseDef: BenchmarkCase, reply: UnstuckReply): CaseScore {
  const minSources = caseDef.minSources ?? 1;
  const anchors = caseDef.anchors?.length ? caseDef.anchors : interestAnchors(caseDef.interest);
  const asksStep = /what step are you in right now\?/i.test(reply.message);
  const topicNonEmpty = Boolean(reply.topic.trim());
  const sourceCount = reply.sources.length;
  const sourcesWellFormed = reply.sources.every((source) => source.title.trim() && source.url.trim() && source.quote.trim().length >= 20);
  const sourcesPublicUrls = reply.sources.every((source) => Boolean(safePublicUrl(source.url)));
  const titlesRelevant =
    sourceCount === 0 ||
    reply.sources.every((source) => anchors.length === 0 || anchors.some((anchor) => matchesAnchor(source.title, anchor) && !personNameZineFalsePositive(source.title, anchor)));
  const forbidViolations = (caseDef.forbidTitlePatterns ?? []).flatMap((pattern) =>
    reply.sources.filter((source) => pattern.test(source.title)).map((source) => source.title),
  );
  const abstentionHonest =
    sourceCount > 0 || /couldn't cite a real page|could not cite/i.test(reply.message) || minSources === 0;
  const pass =
    asksStep &&
    topicNonEmpty &&
    sourcesWellFormed &&
    sourcesPublicUrls &&
    forbidViolations.length === 0 &&
    titlesRelevant &&
    abstentionHonest &&
    sourceCount >= minSources &&
    (minSources === 0 || titlesRelevant);

  return {
    asksStep,
    topicNonEmpty,
    sourceCount,
    sourcesWellFormed,
    sourcesPublicUrls,
    titlesRelevant,
    forbidViolations,
    abstentionHonest,
    pass,
  };
}

export function summarizeReport(results: CaseResult[]): BenchmarkReport["summary"] {
  const passed = results.filter((row) => row.score.pass && !row.error).length;
  const withSources = results.filter((row) => row.reply.sources.length > 0).length;
  const abstained = results.filter((row) => row.reply.sources.length === 0).length;
  const cases = results.length;
  const groundingRows = results.filter((row) => row.grounding);
  const groundingPassed = groundingRows.filter((row) => row.grounding?.pass).length;
  const summary: BenchmarkReport["summary"] = {
    cases,
    passed,
    failed: cases - passed,
    passRate: cases ? Math.round((passed / cases) * 1000) / 1000 : 0,
    withSources,
    abstained,
  };
  if (groundingRows.length) {
    summary.groundingPassed = groundingPassed;
    summary.groundingFailed = groundingRows.length - groundingPassed;
    summary.groundingPassRate = groundingRows.length ? Math.round((groundingPassed / groundingRows.length) * 1000) / 1000 : 0;
  }
  return summary;
}

export function validationNotes(
  mode: "fixture" | "live",
  verifyLive: boolean,
  aiRan: boolean,
  aiSkipped?: string,
): BenchmarkReport["validation"] {
  const ai = aiRan
    ? "Each case judged by Zikelato AI (gpt-6-astra via Lovable gateway) for relevance, pedagogy, and citation quality."
    : aiSkipped
      ? `Zikelato AI evaluation skipped: ${aiSkipped}`
      : undefined;
  if (mode === "fixture") {
    return {
      structural: "Validates topic retention, step question, source shape, relevance filtering, and honest abstention using recorded search fixtures — not live web or quote verification.",
      grounding: "Not run in fixture mode.",
      ai,
    };
  }
  if (verifyLive) {
    return {
      structural: "Same structural checks as fixture mode, on replies produced by live search/fetch.",
      grounding: "Each cited URL is fetched; pass requires readable HTML and a substantial phrase from the quote appearing on the page. Does not judge factual correctness or source quality.",
      ai,
    };
  }
  return {
    structural: "Live web retrieval without post-hoc quote verification.",
    grounding: "Skipped (set ZIKELATO_BENCHMARK_VERIFY=1).",
    ai,
  };
}

export function benchmarkReportToCsv(report: BenchmarkReport): string {
  const header = [
    "id",
    "interest",
    "error",
    "source_count",
    "asks_step",
    "titles_relevant",
    "forbid_violations",
    "source_1_title",
    "source_1_url",
    "source_2_title",
    "source_2_url",
    "message",
    "structural_pass",
    "grounding_pass",
    "quote_verified",
    "ai_pass",
    "ai_relevance",
    "ai_pedagogy",
    "ai_citation_quality",
    "ai_rationale",
    "duration_ms",
  ];
  const lines = report.results.map((row) => {
    const s = row.reply.sources;
    const quoteVerified = row.grounding?.sources.filter((v) => v.quoteOnPage).length ?? "";
    const aiCase = report.ai?.cases.find((item) => item.id === row.id);
    const aiEval = aiCase?.eval;
    return [
      row.id,
      row.interest,
      row.error ?? "",
      String(row.score.sourceCount),
      row.score.asksStep ? "yes" : "no",
      row.score.titlesRelevant ? "yes" : "no",
      row.score.forbidViolations.join("; "),
      s[0]?.title ?? "",
      s[0]?.url ?? "",
      s[1]?.title ?? "",
      s[1]?.url ?? "",
      row.reply.message,
      row.score.pass && !row.error ? "yes" : "no",
      row.grounding ? (row.grounding.pass ? "yes" : "no") : "n/a",
      quoteVerified === "" ? "n/a" : String(quoteVerified),
      aiEval ? (aiEval.pass ? "yes" : "no") : aiCase?.error ? "error" : "n/a",
      aiEval ? String(aiEval.relevance) : "",
      aiEval ? String(aiEval.pedagogy) : "",
      aiEval ? String(aiEval.citationQuality) : "",
      aiEval?.rationale ?? aiCase?.error ?? "",
      String(row.durationMs),
    ].map(csvCell).join(",");
  });
  return [header.join(","), ...lines].join("\n");
}

export function benchmarkSummaryCsv(report: BenchmarkReport): string {
  const s = report.summary;
  return [
    "ran_at,mode,git_sha,origin,cases,structural_passed,structural_failed,structural_pass_rate,grounding_passed,grounding_failed,grounding_pass_rate,ai_passed,ai_failed,ai_pass_rate,with_sources,abstained",
    [
      report.ranAt,
      report.mode,
      report.gitSha ?? "",
      report.origin,
      s.cases,
      s.passed,
      s.failed,
      s.passRate,
      s.groundingPassed ?? "",
      s.groundingFailed ?? "",
      s.groundingPassRate ?? "",
      report.ai?.summary?.passed ?? "",
      report.ai?.summary?.failed ?? "",
      report.ai?.summary?.passRate ?? "",
      s.withSources,
      s.abstained,
    ]
      .map(csvCell)
      .join(","),
  ].join("\n");
}

function personNameZineFalsePositive(title: string, anchor: string): boolean {
  return anchor.toLowerCase() === "zine" && /^Zine [A-Z]/.test(title.trim());
}

function matchesAnchor(title: string, anchor: string): boolean {
  if (anchorMatchesTitle(title, anchor)) return true;
  const a = anchor.trim();
  if (!a) return false;
  if ((a === "recipe" || a === "recipes") && /\bcookbook\b/i.test(title)) return true;
  if (a === "prototype" && /\bprototyp/i.test(title)) return true;
  const re = new RegExp(`(?:^|[^\\p{L}\\p{N}])${escapeRegExp(a)}(?:$|[^\\p{L}\\p{N}])`, "iu");
  return re.test(title) || title.toLowerCase().includes(a.toLowerCase());
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function csvCell(value: string | number): string {
  const text = String(value).replace(/\r?\n/g, " ").trim();
  if (/[",\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

export function sourceList(reply: UnstuckReply): CitedSource[] {
  return reply.sources;
}