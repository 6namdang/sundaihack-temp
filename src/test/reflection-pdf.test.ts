import { describe, expect, it } from "vitest";
import { selectedReflections } from "@/lib/reflection-pdf";
import { emptyReflection } from "@/lib/reflection";
import type { PastOrder } from "@/lib/store";

describe("private PDF selection", () => {
  it("exports only selected completed, unskipped reflections without changing answers", () => {
    const records = ["chosen", "other", "skipped"].map((id) => ({ session: { id, reflection: { ...emptyReflection(), completed: true, skipped: id === "skipped", presence: id === "chosen" ? 3 : null } } })) as PastOrder[];
    const result = selectedReflections(records, ["chosen", "skipped"]);
    expect(result.map((entry) => entry.session.id)).toEqual(["chosen"]);
    expect(result[0]?.session.reflection?.presence).toBe(3);
    expect(result[0]?.session.reflection?.meaning).toBeNull();
    expect(selectedReflections(records, [])).toEqual([]);
  });
});