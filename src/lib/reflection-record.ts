import { CONNECTION_MEANINGS, INVOLVEMENT_MEANINGS, PROCESS_MEANINGS, type Rating, type Reflection } from "./reflection";

function answer(value: Rating | null | undefined, meanings: readonly string[]) {
  if (typeof value === "number") return `${value} of 5 · ${meanings[value - 1]}`;
  return value === "not-sure" ? "Not sure" : value === "not-part" ? "Not part of this session" : "Not answered";
}

export function reflectionRows(reflection: Reflection): string[][] {
  if (reflection.version === 3) return [
    ["How much agency did you feel while working with AI?", answer(reflection.agency, PROCESS_MEANINGS.agency)],
    ["What did you feel connected to during the process?", reflection.connectionTargets?.join(", ") || "Not answered"],
    ["Something else — connection", reflection.connectionOther || "Not answered"],
    ["How strong did that connection feel?", answer(reflection.connectionStrength, PROCESS_MEANINGS.connectionStrength)],
    ["How much did you feel a sense of belonging during the process?", answer(reflection.belonging, PROCESS_MEANINGS.belonging)],
    ["Where or with whom did you feel you belonged?", reflection.belongingWhere || (reflection.belongingAlternative ? answer(reflection.belongingAlternative, []) : "Not answered")],
    ["How alive did you feel while making?", answer(reflection.aliveness, PROCESS_MEANINGS.aliveness)],
    ["Did anything surprise you or lead you somewhere unexpected?", reflection.unexpected || "Not answered"],
    ["What happened?", reflection.unexpectedWhat || "Not answered"],
    ["How did it affect your process?", reflection.unexpectedEffect || "Not answered"],
    ["How helpful was Zikelato for your creative process?", answer(reflection.usefulness, PROCESS_MEANINGS.usefulness)],
    ["What helped, or what would you change?", reflection.usefulnessComment || "Not answered"],
  ];
  const rows = [
    ...(reflection.version === 2 ? [
      ["I felt present in what I was doing.", answer(reflection.presence, INVOLVEMENT_MEANINGS)],
      ["What I explored mattered to me.", answer(reflection.meaning, INVOLVEMENT_MEANINGS)],
      ["I could make choices that shaped the process.", answer(reflection.agency, INVOLVEMENT_MEANINGS)],
    ] : [["Did this feel like your own process?", answer(reflection.agency, ["AI steered it", "2", "3", "4", "I shaped it"])]]),
    ...Object.entries(reflection.connection).map(([key, value]) => [key === "myself" ? "Connection to myself" : key === "people" ? "Connection to other people" : "Connection to the world around me", answer(value, reflection.version === 2 ? CONNECTION_MEANINGS : ["Not at all", "2", "3", "4", "Very connected"])]),
    ["What helped", reflection.helped?.join(", ") || "Not answered"],
    ["Something else that helped", reflection.helpedOther || "Not answered"],
    ["What got in the way", reflection.barriers?.join(", ") || "Not answered"],
    ["Something else that got in the way", reflection.barriersOther || "Not answered"],
    ["Optional comment", reflection.comment || "Not answered"],
  ];
  return rows;
}
