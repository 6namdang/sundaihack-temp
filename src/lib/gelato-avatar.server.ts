import { createClient } from "@supabase/supabase-js";
import { editImage, generateImage, imageSettings } from "./image-gateway.server";
import { avatarPrompt } from "./community";

const FLAVOURS = ["tinker", "reflect", "spark", "express"] as const;

/** Generates a gelato-themed avatar for a signed-in member. Nothing is stored here; the browser saves the result only if the member keeps it. */
export async function handleGelatoAvatar(request: Request) {
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!token || !url || !key) return new Response("Sign in to make an avatar.", { status: 401 });
  const client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: auth } = await client.auth.getUser(token);
  if (!auth.user) return new Response("Sign in to make an avatar.", { status: 401 });
  const apiKey = process.env["LOVABLE_API_KEY"];
  if (!apiKey) return new Response("Avatar maker is not configured yet.", { status: 500 });

  const form = await request.formData();
  const flavours = String(form.get("flavours") ?? "").split(",").filter((id): id is (typeof FLAVOURS)[number] => (FLAVOURS as readonly string[]).includes(id));
  const note = String(form.get("note") ?? "").slice(0, 200);
  const photo = form.get("photo");
  const stream = form.get("stream") !== "false";
  const hasPhoto = photo instanceof File && photo.size > 0;
  if (hasPhoto && (!["image/jpeg", "image/png", "image/webp"].includes(photo.type) || photo.size > 8 * 1024 * 1024)) return new Response("Use a JPG, PNG or WebP photo under 8 MB.", { status: 400 });
  const prompt = avatarPrompt(flavours, note, hasPhoto);
  const config = { ...imageSettings, apiKey };
  const upstream = hasPhoto ? await editImage(config, photo, prompt, stream) : await generateImage(config, prompt, stream);
  return new Response(upstream.body, { status: upstream.status, headers: { "Content-Type": upstream.headers.get("Content-Type") ?? "application/json", "Cache-Control": "no-cache" } });
}
