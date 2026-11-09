import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { beforeEach, describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";
import { hasBeenGreeted, markGreeted } from "@/lib/greeting";

describe("Sign-in-first greeting", () => {
  beforeEach(() => localStorage.clear());

  it("asks a brand-new visitor before showing the idea page", () => {
    expect(hasBeenGreeted()).toBe(false);
  });

  it("stops asking once the visitor has been shown it or skipped it", () => {
    markGreeted();
    expect(hasBeenGreeted()).toBe(true);
  });

  it("has a real page at /welcome to send people to", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const matches = router.matchRoutes("/welcome");
    expect(matches.at(-1)?.pathname).toBe("/welcome");
  });
});
