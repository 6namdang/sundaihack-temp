import { describe, expect, it } from "vitest";
import { composeUnstuck, searchQuery } from "@/lib/unstuck";
import { handleUnstuck } from "@/lib/unstuck.server";
import { isPrivateAddress, looksBlocked, parseBrave, parseDuckDuckGoLite, quoteFromPage, safePublicUrl } from "@/lib/web-tools.server";

const fixture = `
<a rel="nofollow" href="https://www.uxpin.com/studio/blog/paper-prototyping-the-practical-beginners-guide/" class='result-link'>Paper Prototyping: The Complete Guide</a>
<td class='result-snippet'>Learn <b>paper</b> prototyping techniques for UX design. This guide covers when to use paper prototypes and step-by-step methods.</td>
<a rel="nofollow" href="http://127.0.0.1/secret" class='result-link'>Local page</a>
<td class='result-snippet'>This local page should never be cited because the address is private and not a public source.</td>
<a rel="nofollow" href="https://hci.stanford.edu/courses/cs247/2009/handouts/paper-2009-exercise.html" class='result-link'>Paper Prototyping Exercise</a>
<td class='result-snippet'>Stanford HCI paper prototyping exercise. Sketch the interface on paper, then have someone try the tasks while you watch.</td>
`;

describe("composeUnstuck", () => {
  it("asks the step and cites every try", () => {
    const reply = composeUnstuck("a zine about recipes", [
      { title: "Paper Prototyping", url: "https://example.com/paper", quote: "Sketch the interface on paper, then have someone try the tasks while you watch." },
      { title: "Zine workshop", url: "https://example.com/zine", quote: "Fold one sheet and draw eight small pages before you write any finished text." },
    ]);
    expect(reply.message).toContain("Okay. You're into “a zine about recipes”.");
    expect(composeUnstuck("a zine about recipes.", []).message).toContain("Okay. You're into “a zine about recipes”.");
    expect(composeUnstuck("a zine about recipes.", []).message).not.toContain("recipes.”.");
    expect(reply.message).toContain("What step are you in right now?");
    expect(reply.message).toContain("I'm not going to hand you the answer.");
    expect(reply.message).toContain("Try this:");
    expect(reply.message).toContain("And try that:");
    expect(reply.message).toContain("https://example.com/paper");
    expect(reply.message).toContain("https://example.com/zine");
    expect(reply.sources).toHaveLength(2);
  });

  it("does not invent a try when there is no source", () => {
    const reply = composeUnstuck("a tool library", []);
    expect(reply.sources).toEqual([]);
    expect(reply.message).toContain("What step are you in right now?");
    expect(reply.message).toContain("I won't invent a try");
    expect(reply.message).not.toContain("Try this:");
  });
});

describe("searchQuery", () => {
  it("asks for a hands-on exercise about the interest", () => {
    expect(searchQuery("paper prototyping")).toBe("paper prototyping creative exercise hands-on");
  });
});

describe("web tools", () => {
  it("parses lite results and drops private addresses", () => {
    const hits = parseDuckDuckGoLite(fixture);
    expect(hits.map((hit) => hit.url)).toEqual([
      "https://www.uxpin.com/studio/blog/paper-prototyping-the-practical-beginners-guide/",
      "https://hci.stanford.edu/courses/cs247/2009/handouts/paper-2009-exercise.html",
    ]);
    expect(hits[0]?.snippet).toContain("paper prototyping techniques");
  });

  it("reads a Brave result title, snippet, and click path", () => {
    const html = `<div data-type="web"><div class="title search-snippet-title">Bus Stop paper craft</div><a href="/go/v1/abc123">open</a><div class="generic-snippet"><div class="content desktop-default-regular">Print the bus stop template, cut the pieces, and fold the roof before you glue it.</div></div></div>`;
    expect(parseBrave(html)).toEqual([
      { title: "Bus Stop paper craft", snippet: "Print the bus stop template, cut the pieces, and fold the roof before you glue it.", cloak: "/go/v1/abc123" },
    ]);
  });

  it("blocks local and private URLs, and leaves public names alone", () => {
    expect(safePublicUrl("https://example.com/guide")).not.toBeNull();
    expect(safePublicUrl("https://fcc.gov")).not.toBeNull();
    expect(safePublicUrl("javascript:alert(1)")).toBeNull();
    expect(safePublicUrl("http://127.0.0.1/secret")).toBeNull();
    expect(safePublicUrl("http://192.168.1.4/page")).toBeNull();
    expect(safePublicUrl("http://localhost/page")).toBeNull();
    expect(isPrivateAddress("10.0.0.8")).toBe(true);
    expect(isPrivateAddress("8.8.8.8")).toBe(false);
  });

  it("quotes a small action from the fetched page", () => {
    const page = "Intro text about the topic. Sketch the interface on paper, then have someone try the tasks while you watch. More notes follow.";
    const quote = quoteFromPage(page, "A short search snippet about paper prototypes and testing.");
    expect(quote).toContain("Sketch the interface on paper");
  });

  it("treats an access wall as blocked", () => {
    expect(looksBlocked("Please check your connection, disable any ad blockers, or try using a different browser.")).toBe(true);
    expect(looksBlocked("Fold the paper and draw the bus stop.")).toBe(false);
  });
});

describe("handleUnstuck", () => {
  it("refuses a lookup that did not start from this app", async () => {
    const response = await handleUnstuck(new Request("http://localhost:8080/api/unstuck", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ interest: "a zine" }),
    }));
    expect(response.status).toBe(403);
  });

  it("returns sourced tries from the search and the fetched page", async () => {
    const response = await handleUnstuck(
      new Request("http://localhost:8080/api/unstuck", {
        method: "POST",
        headers: { origin: "http://localhost:8080", "content-type": "application/json" },
        body: JSON.stringify({ interest: "paper prototyping" }),
      }),
      {
        searchWeb: async () => parseDuckDuckGoLite(fixture),
        fetchPage: async (url) => (url.includes("stanford") ? "Please check your connection, disable any ad blockers, or try using a different browser." : "Stanford HCI paper prototyping exercise. Sketch the interface on paper, then have someone try the tasks while you watch."),
      },
    );
    expect(response.status).toBe(200);
    const body = (await response.json()) as { message: string; sources: { url: string; quote: string }[] };
    expect(body.message).toContain("What step are you in right now?");
    expect(body.sources).toHaveLength(2);
    expect(body.sources.every((source) => body.message.includes(source.url))).toBe(true);
    expect(body.sources[1]?.quote).toContain("Sketch the interface on paper");
    expect(body.sources[1]?.quote).not.toContain("ad blockers");
  });

  it("does not cite a page that misses the interest", async () => {
    const response = await handleUnstuck(
      new Request("http://localhost:8080/api/unstuck", {
        method: "POST",
        headers: { origin: "http://localhost:8080", "content-type": "application/json" },
        body: JSON.stringify({ interest: "a paper model of a bus stop" }),
      }),
      {
        searchWeb: async () => [{ title: "Tesla, Inc.", url: "https://en.wikipedia.org/wiki/Tesla,_Inc.", snippet: "Tesla announced it would stop manufacturing the Model S and focus on other cars." }],
        fetchPage: async () => null,
      },
    );
    const body = (await response.json()) as { message: string; sources: unknown[] };
    expect(body.sources).toEqual([]);
    expect(body.message).toContain("I won't invent a try");
  });

  it("does not invent a try when search returns nothing", async () => {
    const response = await handleUnstuck(
      new Request("http://localhost:8080/api/unstuck", {
        method: "POST",
        headers: { origin: "http://localhost:8080", "content-type": "application/json" },
        body: JSON.stringify({ interest: "a quiet bench" }),
      }),
      { searchWeb: async () => [], fetchPage: async () => null },
    );
    const body = (await response.json()) as { message: string; sources: unknown[] };
    expect(body.sources).toEqual([]);
    expect(body.message).toContain("I won't invent a try");
  });
});
