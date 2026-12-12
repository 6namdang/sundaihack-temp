import { createOpenAI } from "@ai-sdk/openai";
import type { TutorModels } from "./tutor.server.ts";

export const LOVABLE_GATEWAY_URL = "https://ai.gateway.lovable.dev/v1";
export const DEFAULT_TUTOR_MODEL = "openai/gpt-6-astra";

export type ModelSettings = {
  apiKey: string;
  baseURL?: string;
  tutorModel?: string;
  judgeModel?: string;
  /** "responses" for the Lovable gateway and OpenAI; "chat" for other OpenAI-compatible servers. */
  api?: "responses" | "chat";
};

/** Lovable AI Gateway by default; any OpenAI-compatible endpoint when `baseURL` is given. */
export function createTutorModels(settings: ModelSettings): TutorModels {
  const baseURL = (settings.baseURL || LOVABLE_GATEWAY_URL).replace(/\/+$/, "");
  const lovable = baseURL.startsWith(LOVABLE_GATEWAY_URL.replace(/\/v1$/, ""));
  const provider = createOpenAI({
    baseURL: lovable ? `${baseURL.replace(/\/v1$/, "")}/v1` : baseURL,
    apiKey: settings.apiKey,
    ...(lovable
      ? { headers: { "Lovable-API-Key": settings.apiKey, "X-Lovable-AIG-SDK": "vercel-ai-sdk" } }
      : {}),
  });
  const api = settings.api ?? (lovable ? "responses" : "chat");
  const tutorModel = settings.tutorModel || DEFAULT_TUTOR_MODEL;
  const judgeModel = settings.judgeModel || tutorModel;
  const model = (id: string) => (api === "responses" ? provider.responses(id) : provider.chat(id));
  return {
    tutor: model(tutorModel),
    judge: model(judgeModel),
    ...(api === "responses"
      ? {
          providerOptions: {
            openai: { store: false, ...(lovable ? { reasoningEffort: "low" } : {}) },
          },
        }
      : {}),
  };
}
