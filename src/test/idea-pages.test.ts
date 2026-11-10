import { describe, expect, it } from "vitest";
import { emptyPages, pinSketch, savePages, loadPages } from "@/lib/idea-pages";

describe("mood board sketches", () => {
  it("pins an independent vector snapshot that survives reload", () => {
    const pages = emptyPages();
    pages.strokes = [{ color: "--foreground", points: [[10, 20], [30, 40]] }];
    const pinned = pinSketch(pages, "sketch-1");
    const originalPoint = pages.strokes[0]?.points[0];
    if (!originalPoint) throw new Error("Missing original point");
    originalPoint[0] = 99;
    savePages(pinned);
    const sketch = loadPages("").mood[0];
    expect(sketch?.kind).toBe("sketch");
    if (!sketch || sketch.kind !== "sketch") throw new Error("Missing pinned sketch");
    expect(sketch.strokes[0]?.points).toEqual([[10, 20], [30, 40]]);
  });
  it("does not pin an empty sketch", () => {
    expect(pinSketch(emptyPages(), "empty").mood).toEqual([]);
  });
});