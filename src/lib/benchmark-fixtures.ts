import type { SearchHit } from "./web-tools.server";

/** Deterministic search payloads for hallucination benchmark cases (no network). */
export const BENCHMARK_SEARCH_FIXTURES: Record<string, SearchHit[]> = {
  "nike-business": [
    { title: "Want", url: "https://en.wikipedia.org/wiki/Want", snippet: "Want is a term for desire that philosophers discuss in many unrelated contexts and fields." },
    { title: "The Wanted", url: "https://en.wikipedia.org/wiki/The_Wanted", snippet: "The Wanted were an English-Irish boy band formed in 2009 who released several pop singles." },
    {
      title: "Nike, Inc.",
      url: "https://en.wikipedia.org/wiki/Nike,_Inc.",
      snippet: "Nike is an American athletic footwear and apparel corporation founded as Blue Ribbon Sports before becoming Nike.",
    },
    {
      title: "The AI Doc: Or How I Became an Apocaloptimist",
      url: "https://en.wikipedia.org/wiki/The_AI_Doc",
      snippet: "The AI Doc is a documentary film about artificial intelligence and optimism.",
    },
  ],
  "paper-bus-stop": [
    { title: "Paper", url: "https://en.wikipedia.org/wiki/Paper", snippet: "Paper is a thin material produced by pressing together moist fibres of cellulose pulp." },
    { title: "Model", url: "https://en.wikipedia.org/wiki/Model", snippet: "A model is a representation of something, often smaller than the original." },
    { title: "Tesla, Inc.", url: "https://en.wikipedia.org/wiki/Tesla,_Inc.", snippet: "Tesla designs electric vehicles and energy products." },
    {
      title: "Paper prototyping",
      url: "https://en.wikipedia.org/wiki/Paper_prototyping",
      snippet: "Paper prototyping is a quick way to test interface ideas by sketching screens on paper and walking through tasks with someone watching.",
    },
    {
      title: "Bus stop",
      url: "https://en.wikipedia.org/wiki/Bus_stop",
      snippet: "A bus stop is a designated place where buses pause to pick up and drop off passengers along a public transport route.",
    },
  ],
  "grandmother-zine": [
    {
      title: "Zine",
      url: "https://en.wikipedia.org/wiki/Zine",
      snippet: "A zine is a small-circulation self-published work of original or appropriated texts and images, often reproduced by photocopier.",
    },
    {
      title: "Cookbook",
      url: "https://en.wikipedia.org/wiki/Cookbook",
      snippet: "A cookbook is a collection of recipes that guides home cooks through ingredients, steps, and variations for dishes they want to make.",
    },
  ],
  "paper-prototyping": [
    {
      title: "Paper prototyping",
      url: "https://en.wikipedia.org/wiki/Paper_prototyping",
      snippet: "Paper prototyping is a way to test interface ideas quickly by sketching screens on paper and walking through tasks.",
    },
    {
      title: "Paper Prototyping Exercise",
      url: "https://hci.stanford.edu/courses/cs247/handouts/paper-exercise.html",
      snippet: "Sketch the interface on paper, then have someone try the tasks while you watch where they hesitate.",
    },
  ],
  "stuck-no-match": [],
};