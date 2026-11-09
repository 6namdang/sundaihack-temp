import { describe, it, expect } from "vitest";
import { preparedReply } from "@/lib/zikelato";
describe("preparedReply", () => {
  it("asks for more detail on very short answers instead of quoting them as insight", () => {
    const r = preparedReply({ flavor: "spark", index: 0 }, "a cup", false, "lead");
    expect(r).toContain("Can you add a little more detail?");
    expect(r).not.toContain("unexpected pairing");
  });
  it("orders reaction, reflection, follow-up, next step for full answers", () => {
    const r = preparedReply({ flavor: "spark", index: 0 }, "pair a gelato cup with a plant pot", false, "together");
    expect(r.indexOf("So for you")).toBeLessThan(r.indexOf("Next, think"));
    expect(r.indexOf("Next, think")).toBeLessThan(r.indexOf("next spoonful"));
  });
});

describe("cup size changes reply length", () => {
  const said = "pair a gelato cup with a plant pot for my desk";
  it("small cup is short and direct", () => {
    const r = preparedReply({ flavor: "spark", index: 0 }, said, false, "lead");
    expect(r).not.toContain("Another angle");
    expect(r).not.toContain("So for you");
  });
  it("large cup explores more", () => {
    const small = preparedReply({ flavor: "spark", index: 0 }, said, false, "lead");
    const large = preparedReply({ flavor: "spark", index: 0 }, said, false, "first");
    expect(large).toContain("Another angle");
    expect(large.length).toBeGreaterThan(small.length * 2);
  });
});
