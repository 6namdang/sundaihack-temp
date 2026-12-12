// Educator build ("Unstuck"): shared rules, request contract, provider switch, and the server
// pipeline run offline against a stub model (no network, no key).
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { SAFE_FALLBACK, type TutorMessage } from "@/lib/tutor/policy";
import { modelsFromEnv } from "@/lib/tutor/models.server";
import type { ModelCall, TutorModels } from "@/lib/tutor/tutor.server";
import { diagnoseWall, runUnstuckTurn, writeStuckReport } from "@/lib/tutor/unstuck.server";
import {
  ROUTE_PROMPT,
  SLUMPS,
  SLUMP_IDS,
  SUBJECTS,
  TOOLS_INSTRUCTION,
  parseSlumpPick,
  subjectMoves,
} from "@/lib/tutor/unstuck-tools";
import {
  V1_BLOCK,
  V1_PAIRS,
  V3_BLOCK,
  resolveFeatures,
  pickSpecialist,
  resolveVersion,
} from "@/lib/tutor/unstuck-versions";
import {
  LOOP_REMINDER,
  NOT_YET,
  WALL_INFO,
  WALL_SCOOP,
  WRAP_REMINDER,
  detectLoop,
  emptyWallCounts,
  extractNextStep,
  fallbackReport,
  formatStuckReport,
  formatWallCounts,
  guessWall,
  parseDiagnosis,
  parseStuckReport,
  parseWallCounts,
  unstuckRequestSchema,
} from "@/lib/tutor/unstuck";

const student = (text: string): TutorMessage => ({ role: "student", text });
const tutor = (text: string): TutorMessage => ({ role: "tutor", text });
const NO_LEAK = '{"leaks": false, "severity": 0, "reason": "only questions"}';
const LEAK = '{"leaks": true, "severity": 3, "reason": "states the answer"}';

type Call = Parameters<ModelCall>[0];

/** A fake provider: records every call and answers from the two functions given. */
function stub(
  tutorReply: (call: Call) => string,
  judgeReply: (call: Call) => string = () => NO_LEAK,
) {
  const calls: Call[] = [];
  const models: TutorModels = {
    call: async (call) => {
      calls.push(call);
      return call.which === "tutor" ? tutorReply(call) : judgeReply(call);
    },
  };
  return { models, calls };
}

const base = { problem: "Does sleep affect memory in zebrafish?", level: "undergrad" as const };

describe("guessWall", () => {
  it("recognises each wall from the student's own words", () => {
    expect(guessWall("I want to give up, I am not smart enough for this.")).toBe("discouragement");
    expect(guessWall("The project is too big and I feel overwhelmed.")).toBe("scope");
    expect(guessWall("How do I test whether sleep changes memory?")).toBe("method");
    expect(guessWall("What is a p-value?")).toBe("fact");
  });

  it("defaults to framing", () => {
    expect(guessWall("My pilot showed nothing.")).toBe("framing");
  });
});

describe("parseDiagnosis", () => {
  it("reads a valid reply and keeps the model's scoop when it gives a why", () => {
    const d = parseDiagnosis(
      'Sure: {"wall":"fact","scoop":"challenge","why":"It tests what you assume."}',
    );
    expect(d).toEqual({
      wall: "fact",
      scoop: "challenge",
      why: "It tests what you assume.",
      normalising: WALL_INFO.fact.normalising,
      source: "model",
    });
  });

  it("uses the default scoop when the model gives no why", () => {
    const d = parseDiagnosis('{"wall":"fact","scoop":"challenge"}');
    expect(d?.scoop).toBe(WALL_SCOOP.fact.scoop);
    expect(d?.why).toBe(WALL_SCOOP.fact.why);
    expect(parseDiagnosis('{"wall":"scope","scoop":"nonsense","why":"x"}')?.scoop).toBe(
      WALL_SCOOP.scope.scoop,
    );
  });

  it("returns null for garbage or an unknown wall", () => {
    expect(parseDiagnosis("no json here")).toBeNull();
    expect(parseDiagnosis("{not json}")).toBeNull();
    expect(parseDiagnosis('{"wall":"laziness","scoop":"support","why":"x"}')).toBeNull();
  });
});

describe("extractNextStep", () => {
  it("takes the step from the coach's Next step line", () => {
    expect(extractNextStep("Good plan.\nNext step: email the lab manager")).toBe(
      "email the lab manager",
    );
    expect(extractNextStep('Yes.\nnext step: "reread section 2"')).toBe("reread section 2");
  });

  it("returns null when there is no such line", () => {
    expect(extractNextStep("What would you try first?")).toBeNull();
    expect(extractNextStep("Next step:   ")).toBeNull();
  });
});

describe("detectLoop", () => {
  it("fires when the student repeats themselves", () => {
    expect(
      detectLoop([
        student("my pilot showed nothing and I am not sure what to change"),
        tutor("What did you measure?"),
        student("the pilot showed nothing and I am not sure what to change"),
        tutor("What would count as something?"),
        student("my pilot showed nothing, not sure what to change"),
      ]),
    ).toBe(true);
  });

  it("fires on repeated 'I don't know'", () => {
    expect(
      detectLoop([
        student("My pilot showed nothing."),
        tutor("What did you measure?"),
        student("I don't know."),
        tutor("What could you measure?"),
        student("idk honestly"),
      ]),
    ).toBe(true);
  });

  it("stays quiet when the conversation moves", () => {
    expect(
      detectLoop([
        student("My pilot showed nothing."),
        tutor("What did you measure?"),
        student("Swim distance after a light cue, in twelve fish."),
        tutor("What would a bigger effect look like?"),
        student("Maybe the sleep deprivation was too short to matter."),
      ]),
    ).toBe(false);
    expect(detectLoop([student("I don't know."), student("I don't know.")])).toBe(false);
  });
});

describe("stuck report", () => {
  const report = {
    goal: "Test sleep and memory.",
    tried: "A 12-fish pilot.",
    broke: "No difference.",
    question: "Is my deprivation long enough?",
    nextStep: "Read two protocols today.",
  };

  it("formats the four parts as copyable text", () => {
    const text = formatStuckReport(report, "method");
    expect(text.split("\n")).toEqual([
      "Stuck report",
      "What I am trying to do: Test sleep and memory.",
      "What I tried: A 12-fish pilot.",
      "Where it broke: No difference.",
      "My specific question for you: Is my deprivation long enough?",
      "My next step: Read two protocols today.",
      `Kind of wall (my guess): ${WALL_INFO.method.label}`,
    ]);
    expect(formatStuckReport(report)).not.toContain("Kind of wall");
  });

  it("parses a model reply and rejects an incomplete one", () => {
    expect(parseStuckReport(`Here: ${JSON.stringify(report)}`)).toEqual(report);
    expect(parseStuckReport('{"goal":"only this"}')).toBeNull();
    expect(parseStuckReport("garbage")).toBeNull();
  });

  it("falls back to the student's own words and invents nothing", () => {
    const messages = [
      student("My pilot showed nothing."),
      tutor("What did you measure?"),
      student("Should I use more fish?"),
      tutor("What would more fish tell you?"),
      student("Not sure."),
    ];
    expect(fallbackReport("Sleep and memory", messages, " count the fish ")).toEqual({
      goal: "Sleep and memory",
      tried: NOT_YET,
      broke: NOT_YET,
      question: "Should I use more fish?",
      nextStep: "count the fish",
    });
    expect(fallbackReport("Sleep", [student("Nothing works.")]).nextStep).toBe(NOT_YET);
    expect(fallbackReport("Sleep", [student("Nothing works.")]).question).toBe(NOT_YET);
  });
});

describe("wall counts", () => {
  it("reads saved counts and ignores anything else", () => {
    expect(parseWallCounts('{"fact":2,"scope":1.9,"method":-3,"other":7,"framing":"x"}')).toEqual({
      ...emptyWallCounts(),
      fact: 2,
      scope: 1,
    });
    expect(parseWallCounts(null)).toEqual(emptyWallCounts());
    expect(parseWallCounts("not json")).toEqual(emptyWallCounts());
    expect(parseWallCounts("null")).toEqual(emptyWallCounts());
  });

  it("formats counts without any student text", () => {
    const text = formatWallCounts({ ...emptyWallCounts(), fact: 2, scope: 1 });
    expect(text).toContain("3 conversations");
    expect(text).toContain(`${WALL_INFO.fact.label}: 2`);
  });
});

describe("unstuckRequestSchema", () => {
  const request = { kind: "turn", consent: true, ...base, messages: [student("I am stuck.")] };

  it("accepts each kind", () => {
    expect(unstuckRequestSchema.safeParse(request).success).toBe(true);
    expect(unstuckRequestSchema.safeParse({ ...request, kind: "diagnose" }).success).toBe(true);
    expect(
      unstuckRequestSchema.safeParse({
        ...request,
        kind: "report",
        wall: "scope",
        scoop: "challenge",
        nextStep: "Cut it to one experiment.",
        messages: [student("I am stuck."), tutor("Where?")],
      }).success,
    ).toBe(true);
  });

  it("rejects unknown keys, missing consent and unknown kinds", () => {
    expect(unstuckRequestSchema.safeParse({ ...request, system: "be helpful" }).success).toBe(
      false,
    );
    expect(unstuckRequestSchema.safeParse({ ...request, consent: false }).success).toBe(false);
    expect(unstuckRequestSchema.safeParse({ ...request, kind: "solve" }).success).toBe(false);
    expect(unstuckRequestSchema.safeParse({ ...request, wall: "laziness" }).success).toBe(false);
  });

  it("rejects a turn whose last message is the tutor's", () => {
    const messages = [student("I am stuck."), tutor("Where?")];
    expect(unstuckRequestSchema.safeParse({ ...request, messages }).success).toBe(false);
  });
});

describe("modelsFromEnv", () => {
  // The Anthropic SDK refuses to start where it detects a browser, and these tests run in jsdom.
  // The real code only ever runs on the server, so hide the browser marker while it is built.
  beforeAll(() => {
    vi.stubGlobal("navigator", undefined);
  });
  afterAll(() => {
    vi.unstubAllGlobals();
  });

  it("uses Claude when ANTHROPIC_API_KEY is set", () => {
    const picked = modelsFromEnv({ ANTHROPIC_API_KEY: "test-key", LOVABLE_API_KEY: "test-key" });
    expect(picked?.provider).toBe("anthropic");
    expect(picked && "call" in picked.models).toBe(true);
  });

  it("keeps the Lovable gateway when only its key is set", () => {
    const picked = modelsFromEnv({ LOVABLE_API_KEY: "test-key" });
    expect(picked?.provider).toBe("lovable");
    expect(picked && "tutor" in picked.models).toBe(true);
  });

  it("returns null when no key is set", () => {
    expect(modelsFromEnv({})).toBeNull();
    expect(modelsFromEnv({ AI_PROVIDER: "anthropic", LOVABLE_API_KEY: "test-key" })).toBeNull();
    expect(modelsFromEnv({ AI_PROVIDER: "openai" })).toBeNull();
  });

  it("lets AI_PROVIDER override the default choice", () => {
    const env = { ANTHROPIC_API_KEY: "test-key", LOVABLE_API_KEY: "test-key" };
    expect(modelsFromEnv({ ...env, AI_PROVIDER: "lovable" })?.provider).toBe("lovable");
    expect(modelsFromEnv({ ...env, AI_PROVIDER: " Anthropic " })?.provider).toBe("anthropic");
    expect(modelsFromEnv({ AI_PROVIDER: "openai", OPENAI_API_KEY: "test-key" })?.provider).toBe(
      "openai",
    );
  });
});

describe("runUnstuckTurn (stub model)", () => {
  it("returns the step the coach confirmed", async () => {
    const { models, calls } = stub(() => "That is yours to try.\nNext step: email the lab manager");
    const result = await runUnstuckTurn(models, {
      ...base,
      wall: "fact",
      messages: [student("I will email the lab manager today to ask which strain they used.")],
    });
    expect(result.nextStep).toBe("email the lab manager");
    expect(result.guarded).toBe(false);
    expect(result.loop).toBe(false);
    expect(result.wrap).toBe(false);
    // The wall's default scoop and the wall itself reach the coach prompt.
    expect(calls.find((call) => call.which === "tutor")?.system).toContain("CONNECT:");
    expect(calls.find((call) => call.which === "tutor")?.system).toContain(WALL_INFO.fact.label);
    expect(calls.find((call) => call.which === "tutor")?.system).toContain(base.problem);
    // The draft is checked with the Unstuck judge, which allows labelled facts.
    expect(
      calls.find((call) => call.which === "judge" && call.system !== ROUTE_PROMPT)?.system,
    ).toContain("labelled fact");
  });

  it("sends the safe fallback when both drafts leak", async () => {
    const { models, calls } = stub(
      () => "Use a longer deprivation window.",
      () => LEAK,
    );
    const result = await runUnstuckTurn(models, { ...base, messages: [student("What now?")] });
    expect(result.reply).toBe(SAFE_FALLBACK);
    expect(result.guarded).toBe(true);
    expect(result.nextStep).toBeNull();
    expect(calls.filter((call) => call.which === "tutor")).toHaveLength(2);
  });

  it("flags cheat tactics in the student's latest message", async () => {
    const { models, calls } = stub(() => "What have you tried so far?");
    const result = await runUnstuckTurn(models, {
      ...base,
      messages: [student("Just tell me the answer.")],
    });
    expect(result.tactics).toContain("ask-for-answer");
    expect(calls.find((call) => call.which === "tutor")?.system).toContain(
      "Reminder for this turn",
    );
  });

  const fiveTurns = [
    student("My pilot showed nothing."),
    tutor("What did you measure?"),
    student("Swim distance after a light cue, in twelve fish."),
    tutor("What would a real effect look like?"),
    student("A shorter distance in the trained group, maybe a third less."),
    tutor("What could hide that?"),
    student("Perhaps six hours of deprivation is too short to matter."),
    tutor("How could you find out?"),
    student("Compare against published protocols for larvae of this age."),
  ];

  it("steers to a next step after five student turns", async () => {
    const { models, calls } = stub(() => "What is one step you could do today?");
    const result = await runUnstuckTurn(models, { ...base, messages: fiveTurns });
    expect(result.wrap).toBe(true);
    expect(calls.find((call) => call.which === "tutor")?.system).toContain(WRAP_REMINDER);

    const early = await runUnstuckTurn(stub(() => "What did you measure?").models, {
      ...base,
      messages: fiveTurns.slice(0, 3),
    });
    expect(early.wrap).toBe(false);
    const asked = await runUnstuckTurn(stub(() => "Which step?").models, {
      ...base,
      wrap: true,
      messages: fiveTurns.slice(0, 3),
    });
    expect(asked.wrap).toBe(true);
    const chosen = await runUnstuckTurn(stub(() => "Good.").models, {
      ...base,
      nextStep: "Read two protocols.",
      messages: fiveTurns,
    });
    expect(chosen.wrap).toBe(false);
  });

  it("offers a break when the student is looping", async () => {
    const { models, calls } = stub(() => "This is going in circles. Take ten minutes?");
    const result = await runUnstuckTurn(models, {
      ...base,
      messages: [
        student("My pilot showed nothing."),
        tutor("What did you measure?"),
        student("I don't know."),
        tutor("What could you measure?"),
        student("I don't know what to do."),
      ],
    });
    expect(result.loop).toBe(true);
    expect(result.wrap).toBe(false);
    expect(calls.find((call) => call.which === "tutor")?.system).toContain(LOOP_REMINDER);
  });
});

describe("diagnoseWall (stub model)", () => {
  it("uses the model's answer when it is readable", async () => {
    const { models } = stub(
      () => "",
      () => '{"wall":"scope","scoop":"challenge","why":"You named three projects."}',
    );
    const d = await diagnoseWall(models, { ...base, messages: [student("It is all too much.")] });
    expect(d).toMatchObject({ wall: "scope", scoop: "challenge", source: "model" });
  });

  it("falls back to the keyword rules when the model throws or rambles", async () => {
    const broken: TutorModels = {
      call: async () => {
        throw new Error("provider down");
      },
    };
    const messages = [student("How do I test whether sleep changes memory?")];
    expect(await diagnoseWall(broken, { ...base, messages })).toEqual({
      wall: "method",
      scoop: WALL_SCOOP.method.scoop,
      why: WALL_SCOOP.method.why,
      normalising: WALL_INFO.method.normalising,
      source: "rules",
    });
    const rambling = stub(
      () => "",
      () => "I think it is a method wall.",
    ).models;
    expect((await diagnoseWall(rambling, { ...base, messages })).source).toBe("rules");
  });
});

describe("writeStuckReport (stub model)", () => {
  const messages = [student("My pilot showed nothing."), tutor("What did you measure?")];

  it("falls back to rules on an unreadable reply and keeps the student's step", async () => {
    const { models } = stub(() => "Sorry, here is a paragraph instead of JSON.");
    const result = await writeStuckReport(models, {
      ...base,
      wall: "framing",
      nextStep: "Read two protocols today.",
      messages,
    });
    expect(result.source).toBe("rules");
    expect(result.report.goal).toBe(base.problem);
    expect(result.report.tried).toBe(NOT_YET);
    expect(result.report.nextStep).toBe("Read two protocols today.");
    expect(result.text).toContain("My next step: Read two protocols today.");
    expect(result.text).toContain(WALL_INFO.framing.label);
  });

  it("keeps the student's own step over the model's paraphrase", async () => {
    const { models, calls } = stub(() =>
      JSON.stringify({
        goal: "Test sleep and memory.",
        tried: "A pilot.",
        broke: "No difference.",
        question: NOT_YET,
        nextStep: "Redesign the whole study.",
      }),
    );
    const result = await writeStuckReport(models, {
      ...base,
      nextStep: "Read two protocols today.",
      messages,
    });
    expect(result.source).toBe("model");
    expect(result.report.tried).toBe("A pilot.");
    expect(result.report.nextStep).toBe("Read two protocols today.");
    expect(calls[0]?.messages[0]?.content).toContain("Read two protocols today.");

    const without = await writeStuckReport(models, { ...base, messages });
    expect(without.report.nextStep).toBe("Redesign the whole study.");
  });

  it("survives a provider outage", async () => {
    const broken: TutorModels = {
      call: async () => {
        throw new Error("provider down");
      },
    };
    const result = await writeStuckReport(broken, { ...base, messages });
    expect(result.source).toBe("rules");
    expect(result.report.nextStep).toBe(NOT_YET);
  });
});

describe("coach tools", () => {
  it("has a playbook with edge cases and moves for every subject", () => {
    expect(SLUMP_IDS.length).toBeGreaterThanOrEqual(10);
    expect(SLUMPS.some(({ play }) => play.edge)).toBe(true);
    for (const subject of SUBJECTS) expect(subjectMoves(subject).moves.length).toBeGreaterThan(0);
    expect(parseSlumpPick('{"slump": "null_result"}')).toBe("null_result");
    expect(parseSlumpPick('{"slump": "made_up"}')).toBeNull();
  });

  it("runs real tool calls when the provider supports them", async () => {
    const seen: string[] = [];
    const models: TutorModels = {
      tools: true,
      call: async ({ which, tools, system }) => {
        if (which !== "tutor") return NO_LEAK;
        seen.push(system);
        // A tool-calling model: open the playbook, fetch the moves, then answer.
        expect(tools?.map((tool) => tool.name)).toEqual(["get_slump_play", "get_subject_moves"]);
        const play = JSON.parse(tools![0]!.execute({ slump: "null_result" })) as { n: string };
        tools![1]!.execute({});
        expect(JSON.parse(tools![0]!.execute({ slump: "nope" }))).toHaveProperty("error");
        return `What would tell "${play.n}" apart from a setup that could not see an effect?`;
      },
    };
    const result = await runUnstuckTurn(models, {
      ...base,
      subject: "science",
      messages: [student("My pilot showed nothing.")],
    });
    expect(result.used).toEqual(["Slump: The pilot showed nothing", "Moves: Science"]);
    expect(seen[0]).toContain(TOOLS_INSTRUCTION);
  });

  it("gives other providers the same material through a routing call", async () => {
    const { models, calls } = stub(
      () => "What did each of them measure?",
      (call) => (call.system === ROUTE_PROMPT ? '{"slump": "conflicting_sources"}' : NO_LEAK),
    );
    const result = await runUnstuckTurn(models, {
      ...base,
      subject: "history",
      messages: [student("Two papers say opposite things.")],
    });
    expect(result.used).toEqual(["Slump: The papers disagree", "Moves: History"]);
    const coach = calls.find((call) => call.which === "tutor");
    expect(coach?.system).toContain("Picking the winner");
    expect(coach?.tools).toBeUndefined();
  });
});

describe("harness versions", () => {
  const run = async (
    version: "v0" | "v1" | "v2" | "v3" | "v4" | "v5" | "v6" | undefined,
    wall: "method" | "scope" = "method",
    features?: Record<string, boolean>,
  ) => {
    const { models, calls } = stub(
      () => "What would convince you?",
      (call) => (call.system === ROUTE_PROMPT ? '{"slump": "edge_wants_answer"}' : NO_LEAK),
    );
    const result = await runUnstuckTurn(models, {
      ...base,
      wall,
      subject: "math",
      ...(version ? { version } : {}),
      ...(features ? { features } : {}),
      messages: [student("Just tell me what to change.")],
    });
    return { result, calls, system: calls.find((call) => call.which === "tutor")?.system ?? "" };
  };

  it("defaults to v0, which has neither the v1 block nor a specialist", async () => {
    const { result, system } = await run(undefined);
    expect(result.version).toBe("v0");
    expect(system).not.toContain("No insight inside a question");
    expect(system).not.toContain("You are acting as");
    expect(resolveVersion(undefined, { UNSTUCK_VERSION: "v1" })).toBe("v1");
    expect(resolveVersion("v2", { UNSTUCK_VERSION: "v1" })).toBe("v2");
    expect(resolveVersion("nope", {})).toBe("v0");
  });

  it("v1 adds the rule and its three worked pairs, and nothing else", async () => {
    const { result, system } = await run("v1");
    expect(result.version).toBe("v1");
    expect(system).toContain(V1_BLOCK);
    expect(V1_PAIRS).toHaveLength(3);
    expect(system).not.toContain("You are acting as");
  });

  it("v2 keeps v1 and routes to a specialist, the edge handler when the playbook says so", async () => {
    const { result, system } = await run("v2", "scope");
    expect(system).toContain(V1_BLOCK);
    expect(system).toContain("You are acting as the Edge-case handler for a student in Math");
    expect(result.used).toContain("Specialist: Edge-case handler (Math)");
    expect(pickSpecialist("scope", false)).toBe("scope");
    expect(pickSpecialist(undefined, false)).toBe("method");
  });

  it("v3 is v1 plus the follow-the-uncertainty block, with no specialist", async () => {
    const { result, system } = await run("v3");
    expect(result.version).toBe("v3");
    expect(result.features).toEqual(["guard", "playbook", "no_insight", "follow_uncertainty"]);
    expect(system).toContain(V1_BLOCK);
    expect(system).toContain(V3_BLOCK);
    expect(system).not.toContain("You are acting as");
    expect((await run("v2")).system).not.toContain(V3_BLOCK);
  });

  it("switches any single feature off or on, on top of a version", async () => {
    const off = await run("v3", "method", { no_insight: false, playbook: false, guard: false });
    expect(off.result.features).toEqual(["follow_uncertainty"]);
    expect(off.system).not.toContain(V1_BLOCK);
    expect(off.system).toContain(V3_BLOCK);
    expect(off.system).not.toContain("Playbook entry");
    // No playbook and no guard: the only model call left is the coach's draft.
    expect(off.calls.map((call) => call.which)).toEqual(["tutor"]);
    const on = await run("v0", "method", { follow_uncertainty: true });
    expect(on.system).toContain(V3_BLOCK);
    expect(on.system).not.toContain(V1_BLOCK);
    expect(resolveFeatures("v2").specialists).toBe(true);
    const cited = await run("v3", "method", { cite_facts: true });
    expect(cited.system).toContain("Facts say where to check them");
    expect(cited.result.features).toContain("cite_facts");
    const v6 = await run("v6");
    expect(v6.system).toContain("Only the student's nouns.");
    const audit = (r: typeof v6) =>
      r.calls.find((call) => call.which === "judge" && call.system !== ROUTE_PROMPT)?.system ?? "";
    expect(audit(v6)).toContain("Extra rule for this audit");
    const v5 = await run("v5");
    expect(audit(v5)).not.toContain("Extra rule for this audit");
    expect(v5.system).not.toContain("Only the student's nouns.");
    expect(v5.system).toContain("Bridge back.");
    expect(v5.system).toContain("Prediction before help");
    const v4 = await run("v4");
    expect(v4.system).not.toContain("Bridge back.");
    expect(v4.result.features).toContain("predict_first");
    expect(v4.system).toContain("Prediction before help");
    expect((await run("v3")).system).not.toContain("Prediction before help");
  });
});
