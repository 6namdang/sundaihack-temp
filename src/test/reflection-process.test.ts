import { describe, expect, it } from "vitest";
import { emptyReflection, updateConnection, updateUnexpected, PROCESS_MEANINGS, reflectionProgress } from "@/lib/reflection";
import { reflectionRows } from "@/lib/reflection-record";

describe("exploratory process reflection", () => {
  it("tracks answered steps without requiring optional follow-ups or aggregating ratings", () => {
    expect(reflectionProgress(emptyReflection())).toEqual([false, false, false, false, false, false]);
    expect(reflectionProgress({ ...emptyReflection(), agency: "not-sure", connectionTargets: ["Not sure"], belonging: 1 })).toEqual([true, true, true, false, false, false]);
  });
  it("starts all six answers and follow-ups unanswered", () => {
    const r = emptyReflection();
    expect([r.agency, r.connectionTargets, r.connectionStrength, r.belonging, r.belongingWhere, r.belongingAlternative, r.aliveness, r.unexpected, r.unexpectedWhat, r.unexpectedEffect, r.usefulness, r.usefulnessComment]).toEqual(Array(12).fill(null));
    expect(r.version).toBe(3);
  });
  it.each(["Nothing in particular", "Not sure"])("makes %s exclusive and clears hidden connection answers", (choice) => {
    const result = updateConnection({ ...emptyReflection(), connectionTargets: ["Nature", "Something else"], connectionStrength: 5, connectionOther: "My garden" }, choice);
    expect(result.connectionTargets).toEqual([choice]);
    expect(result.connectionStrength).toBeNull();
    expect(result.connectionOther).toBeNull();
    expect(updateConnection(result, "Myself").connectionTargets).toEqual(["Myself"]);
  });
  it("allows multiple connections and clears the last choice to null", () => {
    const result = updateConnection(updateConnection(emptyReflection(), "Nature"), "Myself");
    expect(result.connectionTargets).toEqual(["Nature", "Myself"]);
    expect(updateConnection(updateConnection(result, "Nature"), "Myself").connectionTargets).toBeNull();
  });
  it.each(["Yes", "Maybe"] as const)("retains optional unexpected details for %s, clearing them for No", (choice) => {
    const result = updateUnexpected({ ...emptyReflection(), unexpected: "No", unexpectedWhat: "A new idea", unexpectedEffect: "Opened another direction" }, choice);
    expect(result.unexpectedWhat).toBe("A new idea");
    const cleared = updateUnexpected(result, "No");
    expect(cleared.unexpectedWhat).toBeNull();
    expect(cleared.unexpectedEffect).toBeNull();
  });
  it("uses five separate semantic scales without an overall score", () => {
    expect(Object.values(PROCESS_MEANINGS).map((scale) => [scale.length, scale[0], scale[4]])).toEqual([
      [5, "Very little", "A lot"], [5, "A little", "Very strong"], [5, "Not at all", "Very much"], [5, "Not at all", "Very alive"], [5, "Not helpful", "Very helpful"],
    ]);
    const rows = reflectionRows({ ...emptyReflection(), agency: 1, belonging: 2, aliveness: 3, usefulness: 5 });
    expect(rows.map(([, answer]) => answer)).toContain("1 of 5 · Very little");
    expect(rows.map(([, answer]) => answer)).toContain("5 of 5 · Very helpful");
    expect(rows).toHaveLength(12);
  });
  it("preserves version-two scale meanings", () => {
    const rows = reflectionRows({ ...emptyReflection(), version: 2, agency: 5, connection: { myself: 1, people: null, world: null } });
    expect(rows[2]?.[1]).toBe("5 of 5 · Very much");
    expect(rows[3]?.[1]).toBe("1 of 5 · Much less");
  });
});