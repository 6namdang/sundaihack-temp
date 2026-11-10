import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { emptyReflection, toggleChoice, encounteredMethods } from "@/lib/reflection";
import { ReflectionSurvey } from "@/components/zk/ReflectionSurvey";
import { StoreProvider, useStore } from "@/lib/store";
vi.mock("@tanstack/react-router", () => ({ Link: ({ children, to }: { children: React.ReactNode; to: string }) => <a href={to}>{children}</a> }));
function Setup() {
  const { set, session, past, newOrder } = useStore();
  if (!session) return <button onClick={() => set((s) => ({ ...s, session: { id: "test", createdAt: 1, plan: [], pos: 0, completed: 0, round: 0, roundStart: 0, awaitingNext: false, messages: [], discoveries: [], status: "done", usedFlavors: [] } }))}>Set session</button>;
  return <><ReflectionSurvey onView={vi.fn()} /><output data-testid="result">{JSON.stringify(session.reflection)}</output><output data-testid="past">{JSON.stringify(past)}</output><button onClick={newOrder}>Next session</button></>;
}
function setup() { localStorage.clear(); render(<StoreProvider><Setup /></StoreProvider>); fireEvent.click(screen.getByText("Set session")); }
// The scale is a native range input; sliders are rendered in question order.
// An unanswered thumb already sits at 3, so step through a different value
// first — otherwise React sees no change and the answer stays unset.
function setSlider(index: number, value: number) {
  const el = screen.getAllByRole("slider")[index];
  if (!el) throw new Error("Missing slider control");
  fireEvent.change(el, { target: { value: String(value === 1 ? 2 : 1) } });
  fireEvent.change(el, { target: { value: String(value) } });
  return el;
}
describe("optional reflection", () => {
  it("starts with no answers and unchecked sharing permission", () => {
    const a = emptyReflection();
    expect(a.agency).toBeNull(); expect(Object.values(a.connection)).toEqual([null, null, null]);
    expect(a.helped).toBeNull(); expect(a.barriers).toBeNull(); expect(a.comment).toBeNull(); expect(a.sharePermission).toBe(false);
  });
  it("finishes with zero answers without validation or loss of session access", () => {
    setup(); fireEvent.click(screen.getByRole("button", { name: "Finish" }));
    expect(JSON.parse(screen.getByTestId("result").textContent ?? "{}")).toEqual({ ...emptyReflection(), completed: true });
    expect(screen.getByRole("link", { name: "Reflection history" })).toHaveAttribute("href", "/reflections");
    expect(JSON.parse(screen.getByTestId("past").textContent ?? "[]")[0].session.id).toBe("test");
    expect(screen.queryByRole("alert")).toBeNull();
  });
  it("allows deselecting a rating", () => {
    setup(); const rating = setSlider(0, 1);
    expect(rating).toHaveAttribute("aria-valuetext", "1 of 5, Very little");
    fireEvent.click(screen.getByRole("button", { name: "Clear answer: How much agency did you feel while working with AI?" }));
    expect(screen.getAllByRole("slider")[0]).toHaveAttribute("aria-valuetext", "No answer selected");
  });
  it("skipping discards answers as null and preserves access", () => {
    setup(); setSlider(0, 1);
    fireEvent.click(screen.getByRole("button", { name: "Skip reflection" }));
    expect(JSON.parse(screen.getByTestId("result").textContent ?? "{}")).toEqual({ ...emptyReflection(), completed: true, skipped: true });
    expect(screen.getByRole("link", { name: "Reflection history" })).toHaveAttribute("href", "/reflections");
    expect(JSON.parse(screen.getByTestId("past").textContent ?? "[]")[0].session.id).toBe("test");
  });
  it("deselects chips to null and keeps exclusive choices exclusive", () => {
    expect(toggleChoice(["Not sure"], "Not sure", ["Not sure"])).toBeNull();
    expect(toggleChoice(["AI questions"], "Nothing stood out", ["Nothing stood out", "Not sure"])).toEqual(["Nothing stood out"]);
  });
  it("does not show selected but unused methods as encountered", () => {
    expect(encounteredMethods({ messages: [], usedFlavors: ["tinker"] } as unknown as Parameters<typeof encounteredMethods>[0])).toEqual([]);
  });
  it("saves answers in past sessions with unanswered items null", () => {
    setup(); setSlider(0, 3);
    fireEvent.click(screen.getByRole("button", { name: "Finish" }));
    const saved = JSON.parse(screen.getByTestId("past").textContent ?? "[]");
    expect(saved[0].session.reflection.agency).toBe(3);
    expect(saved[0].session.reflection.meaning).toBeNull();
    expect(saved[0].session.reflection.connection.myself).toBeNull();
    expect(saved[0].session.reflection.sharePermission).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: "Next session" }));
    const persisted = JSON.parse(localStorage.getItem("zikelato-prototype-v1") ?? "{}");
    expect(persisted.past).toHaveLength(1);
    expect(persisted.past[0].session.reflection.agency).toBe(3);
  });
});