import { describe, expect, it } from "vitest";
import { emptyPages, pinSketch, savePages, loadPages, journalProgress } from "@/lib/idea-pages";

describe("mood board sketches", () => {
  it("saves journal thoughts and stages across reload and new sessions", () => {
    const pages = emptyPages();
    pages.entries = [{ id: "entry", title: "Garden", body: "Start with one pot", stage: "complete", createdAt: "2026-11-10T00:00:00Z", updatedAt: "2026-11-10T00:00:00Z" }];
    savePages(pages);
    expect(loadPages("A new idea").entries).toEqual(pages.entries);
    expect(journalProgress(loadPages("").entries)).toEqual({ total: 1, completed: 1 });
  });
  it("pins an independent vector snapshot that survives reload", () => {
    const pages = emptyPages();
    pages.strokes = [{ color: "--foreground", points: [[10, 20], [30, 40]], brush: "watercolour", width: 32, opacity: 0.5, pressures: [0.2, 0.8] }];
    const pinned = pinSketch(pages, "sketch-1");
    const originalPoint = pages.strokes[0]?.points[0];
    if (!originalPoint) throw new Error("Missing original point");
    originalPoint[0] = 99;
    savePages(pinned);
    const sketch = loadPages("").mood[0];
    expect(sketch?.kind).toBe("sketch");
    if (!sketch || sketch.kind !== "sketch") throw new Error("Missing pinned sketch");
    expect(sketch.strokes[0]?.points).toEqual([[10, 20], [30, 40]]);
    expect(sketch.strokes[0]?.brush).toBe("watercolour");
    expect(sketch.strokes[0]?.width).toBe(32);
    expect(sketch.strokes[0]?.opacity).toBe(0.5);
    expect(sketch.strokes[0]?.pressures).toEqual([0.2, 0.8]);
  });
  it("does not pin an empty sketch", () => {
    expect(pinSketch(emptyPages(), "empty").mood).toEqual([]);
  });
});