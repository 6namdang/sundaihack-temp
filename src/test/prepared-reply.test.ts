import { describe, it, expect } from "vitest";
import { preparedReply } from "@/lib/zikelato";
describe("preparedReply", () => {
  it("asks for more detail on very short answers instead of quoting them as insight", () => {
    const r = preparedReply({ flavor: "spark", index: 0 }, "a cup", false, "lead");
    expect(r).toContain("Can you add a little more detail?");
    expect(r).not.toContain("unexpected pairing");
  });
  it("orders reaction, reflection, follow-up, next step for full answers", () => {
    const r = preparedReply({ flavor: "spark", index: 0 }, "pair a gelato cup with a plant pot", false, "lead");
    expect(r.indexOf("So for you")).toBeLessThan(r.indexOf("Next, think"));
    expect(r.indexOf("Next, think")).toBeLessThan(r.indexOf("next spoonful"));
  });
});
