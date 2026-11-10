export type ImageConfig = { baseURL: string; apiKey: string; model: string; format: "openai" };
export const imageSettings: Omit<ImageConfig, "apiKey"> = { baseURL: "https://ai.gateway.lovable.dev", model: "openai/gpt-image-2.5-sunburst", format: "openai" };

export function generateImage(config: ImageConfig, prompt: string, stream = true, signal?: AbortSignal) {
  return fetch(`${config.baseURL}/v1/images/generations`, {
    method: "POST",
    headers: { Authorization: `Bearer ${config.apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: config.model, prompt, size: "1024x1024", quality: "low", ...(stream ? { stream: true, partial_images: 1 } : {}) }),
    signal: signal ?? null,
  });
}

export function editImage(config: ImageConfig, image: File, prompt: string, stream = true, signal?: AbortSignal) {
  const form = new FormData();
  form.set("model", config.model);
  form.set("prompt", prompt);
  form.set("image", image);
  form.set("size", "1024x1024");
  form.set("quality", "low");
  if (stream) { form.set("stream", "true"); form.set("partial_images", "1"); }
  return fetch(`${config.baseURL}/v1/images/edits`, { method: "POST", headers: { Authorization: `Bearer ${config.apiKey}` }, body: form, signal: signal ?? null });
}
