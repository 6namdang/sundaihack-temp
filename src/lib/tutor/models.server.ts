import Anthropic from "@anthropic-ai/sdk";
import { createOpenAI } from "@ai-sdk/openai";
import type { ModelCall, TutorModels } from "./tutor.server.ts";

/** The Claude model the coach runs on. Change it here, or set TUTOR_MODEL in the environment. */
export const CLAUDE_MODEL = "claude-opus-5-5";
/** The Claude model that checks each draft reply before it is sent. Override with JUDGE_MODEL. */
export const CLAUDE_JUDGE_MODEL = "claude-haiku-5-5";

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

/**
 * Claude through the official Anthropic SDK. The key comes from the caller (the server reads
 * ANTHROPIC_API_KEY); it is never logged and never sent to the browser.
 */
export function createClaudeModels(settings: {
  apiKey: string;
  tutorModel?: string;
  judgeModel?: string;
}): TutorModels {
  const client = new Anthropic({ apiKey: settings.apiKey, maxRetries: 2 });
  const ids = {
    tutor: settings.tutorModel || CLAUDE_MODEL,
    judge: settings.judgeModel || CLAUDE_JUDGE_MODEL,
  };
  const call: ModelCall = async ({ which, system, messages, abortSignal, tools }) => {
    const model = ids[which];
    const convo: Anthropic.Beta.BetaMessageParam[] = [...messages];
    // A tool loop: while Claude asks for a tool, run it and send the result back. Capped, so a
    // model that keeps calling tools cannot hold the request open.
    for (let step = 0; step < 6; step += 1) {
      const response = await client.beta.messages.create(
        {
          model,
          max_tokens: 16000,
          system,
          messages: convo,
          ...(tools?.length
            ? {
                tools: tools.map((tool) => ({
                  name: tool.name,
                  description: tool.description,
                  input_schema: tool.inputSchema,
                })),
              }
            : {}),
          // Short conversational turns: low effort keeps each reply quick. Older models reject the field.
          ...(/^claude-(opus|sonnet|haiku|fable|mythos)-5/.test(model)
            ? { output_config: { effort: "low" as const } }
            : {}),
          // If a safety classifier declines the request, the API retries it on the model's default
          // fallback inside the same call. Models without fallbacks simply run alone.
          betas: ["server-side-fallback-2026-07-01"],
          fallbacks: "default",
        },
        abortSignal ? { signal: abortSignal } : undefined,
      );
      // A declined request has no usable text: return nothing and let the caller fall back.
      if (response.stop_reason === "refusal") return "";
      if (response.stop_reason !== "tool_use" || !tools?.length)
        return response.content
          .map((block) => (block.type === "text" ? block.text : ""))
          .join("")
          .trim();
      // Send Claude's own turn back unchanged, then one result per tool call, all in one message.
      convo.push({ role: "assistant", content: response.content });
      const results: Anthropic.Beta.BetaToolResultBlockParam[] = [];
      for (const block of response.content) {
        if (block.type !== "tool_use") continue;
        const tool = tools.find((candidate) => candidate.name === block.name);
        results.push({
          type: "tool_result",
          tool_use_id: block.id,
          content: tool ? tool.execute(block.input) : "Unknown tool.",
          ...(tool ? {} : { is_error: true }),
        });
      }
      convo.push({ role: "user", content: results });
    }
    return "";
  };
  return { call, tools: true };
}

export type Provider = "anthropic" | "lovable" | "openai";
type Env = Record<string, string | undefined>;

/**
 * Picks the provider from the environment. AI_PROVIDER wins when set; otherwise Claude is used when
 * ANTHROPIC_API_KEY is present, and the Lovable gateway (the app's original provider) when it is not.
 * Returns null when the chosen provider has no key.
 */
export function modelsFromEnv(
  env: Env = process.env,
): { provider: Provider; models: TutorModels } | null {
  const asked = (env["AI_PROVIDER"] ?? "").trim().toLowerCase();
  const provider: Provider =
    asked === "anthropic" || asked === "lovable" || asked === "openai"
      ? asked
      : env["ANTHROPIC_API_KEY"]
        ? "anthropic"
        : "lovable";
  const tutorModel = env["TUTOR_MODEL"];
  const judgeModel = env["JUDGE_MODEL"];
  const ids = {
    ...(tutorModel ? { tutorModel } : {}),
    ...(judgeModel ? { judgeModel } : {}),
  };
  if (provider === "anthropic") {
    const apiKey = env["ANTHROPIC_API_KEY"];
    return apiKey ? { provider, models: createClaudeModels({ apiKey, ...ids }) } : null;
  }
  if (provider === "openai") {
    const apiKey = env["OPENAI_API_KEY"];
    const baseURL = env["OPENAI_BASE_URL"] || "https://api.openai.com/v1";
    return apiKey
      ? {
          provider,
          models: createTutorModels({
            apiKey,
            baseURL,
            api: env["OPENAI_BASE_URL"] ? "chat" : "responses",
            tutorModel: tutorModel || "gpt-4o-mini",
            ...(judgeModel ? { judgeModel } : {}),
          }),
        }
      : null;
  }
  const apiKey = env["LOVABLE_API_KEY"];
  return apiKey ? { provider, models: createTutorModels({ apiKey, ...ids }) } : null;
}
