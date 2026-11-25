import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { communityPostSchema, profileSchema, replySchema } from "./community";

function publicClient() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Community is temporarily unavailable.");
  const client = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
      headers.set("apikey", key);
      return fetch(input, { ...init, headers });
    } },
  });
  return { client, url };
}
const POST_COLUMNS = "id,user_id,title,body,created_at,photo_path,photo_alt,flavours,topic,tip,is_anonymous";
type PublicProfile = { id: string; display_name: string; bio: string; avatar_url: string };
async function loadPublicProfiles(client: ReturnType<typeof publicClient>["client"], ids: string[]): Promise<PublicProfile[]> {
  if (!ids.length) return [];
  const { data, error } = await client.from("profiles").select("id,display_name,bio,avatar_url").eq("is_public", true).in("id", ids);
  if (error) throw new Error("Community profiles could not be loaded.");
  return Promise.all((data ?? []).map(async (profile) => profile.avatar_url.startsWith("avatar:") ? { ...profile, avatar_url: await signAvatar(client, profile.avatar_url) } : profile));
}
async function signAvatar(client: ReturnType<typeof publicClient>["client"], value: string) {
  void client;
  // Path comes only from a public profile row; files themselves are owner-only, so sign server-side.
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const signed = await supabaseAdmin.storage.from("community-photos").createSignedUrl(value.slice(7), 3600);
  return signed.data?.signedUrl?.replace(process.env["SUPABASE_URL"] ?? "", import.meta.env["VITE_SUPABASE_URL"]) ?? "";
}
async function signPhoto(client: ReturnType<typeof publicClient>["client"], url: string, path: string | null) {
  void client;
  // Path comes only from a published post row; files themselves are owner-only, so sign server-side.
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const signed = path ? await supabaseAdmin.storage.from("community-photos").createSignedUrl(path, 3600) : null;
  return signed?.data?.signedUrl?.replace(url, import.meta.env["VITE_SUPABASE_URL"]) ?? null;
}

export const getCommunityPosts = createServerFn({ method: "GET" }).handler(async () => {
  const { client, url } = publicClient();
  const { data, error } = await client.from("community_posts").select(POST_COLUMNS).order("created_at", { ascending: false }).limit(100);
  if (error) throw new Error("Community could not be loaded. Please try again.");
  const ids = data.map((post) => post.id);
  const repliesResult = ids.length ? await client.from("community_replies").select("id,post_id,user_id,body,created_at").in("post_id", ids).order("created_at") : { data: [], error: null };
  if (repliesResult.error) throw new Error("Replies could not be loaded. Please try again.");
  const replies = repliesResult.data ?? [];
  const memberIds = [...new Set([...data.filter((post) => !post.is_anonymous).map((post) => post.user_id), ...replies.map((reply) => reply.user_id)])];
  const profiles = await loadPublicProfiles(client, memberIds);
  return Promise.all(data.map(async ({ photo_path, ...post }) => {
    const anonymous = post.is_anonymous;
    // Anonymous posts never carry the author's id or profile to the browser.
    return { ...post, user_id: anonymous ? null : post.user_id, profile: anonymous ? null : profiles.find((profile) => profile.id === post.user_id) ?? null, replies: replies.filter((reply) => reply.post_id === post.id).map((reply) => ({ ...reply, profile: profiles.find((profile) => profile.id === reply.user_id) ?? null })), photoUrl: await signPhoto(client, url, photo_path) };
  }));
});
/** Public profile: only the chosen name, avatar, bio and posts published with that profile. */
export const getPublicProfile = createServerFn({ method: "GET" }).inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).strict().parse(input)).handler(async ({ data }) => {
  const { client, url } = publicClient();
  const [profile] = await loadPublicProfiles(client, [data.id]);
  if (!profile) return null;
  const result = await client.from("community_posts").select(POST_COLUMNS).eq("user_id", data.id).eq("is_anonymous", false).order("created_at", { ascending: false }).limit(50);
  if (result.error) throw new Error("This profile could not be loaded.");
  const posts = await Promise.all((result.data ?? []).map(async ({ photo_path, ...post }) => ({ id: post.id, title: post.title, body: post.body, created_at: post.created_at, flavours: post.flavours, topic: post.topic, tip: post.tip, photo_alt: post.photo_alt, photoUrl: await signPhoto(client, url, photo_path) })));
  return { profile, posts };
});
export const getMyCommunityPostIds = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data, error } = await context.supabase.from("community_posts").select("id").eq("user_id", context.userId);
  if (error) throw new Error("Your posts could not be loaded.");
  return data.map((row) => row.id);
});
export const getMyCommunityProfile = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data, error } = await context.supabase.from("profiles").select("id,display_name,bio,avatar_url,is_public").eq("id", context.userId).maybeSingle();
  if (error) throw new Error("Your profile could not be loaded.");
  if (!data) return null;
  let avatar_display = data.avatar_url;
  if (data.avatar_url.startsWith("avatar:")) {
    const signed = await context.supabase.storage.from("community-photos").createSignedUrl(data.avatar_url.slice(7), 3600);
    avatar_display = signed.data?.signedUrl?.replace(process.env["SUPABASE_URL"] ?? "", import.meta.env["VITE_SUPABASE_URL"]) ?? "";
  }
  return { ...data, avatar_display };
});
export const saveCommunityProfile = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: unknown) => profileSchema.parse(input)).handler(async ({ data, context }) => {
  if (data.avatarUrl.startsWith("avatar:") && !data.avatarUrl.startsWith(`avatar:${context.userId}/`)) throw new Error("Use an avatar you made.");
  const { error } = await context.supabase.from("profiles").upsert({ id: context.userId, display_name: data.displayName, bio: data.bio, avatar_url: data.avatarUrl, is_public: true });
  if (error) throw new Error("Your profile could not be saved.");
  return { ok: true };
});
export const publishCommunityReply = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: unknown) => replySchema.parse(input)).handler(async ({ data, context }) => {
  const { error } = await context.supabase.from("community_replies").insert({ post_id: data.postId, user_id: context.userId, body: data.body });
  if (error) throw new Error("Your reply could not be posted. Please try again.");
  return { ok: true };
});
export const removeCommunityReply = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).strict().parse(input)).handler(async ({ data, context }) => {
  const { error } = await context.supabase.from("community_replies").delete().eq("id", data.id).eq("user_id", context.userId);
  if (error) throw new Error("Your reply could not be removed.");
  return { ok: true };
});
export const publishCommunityPost = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: unknown) => communityPostSchema.parse(input)).handler(async ({ data, context }) => {
  if (data.photoPath) {
    if (!data.photoPath.startsWith(`${context.userId}/`)) throw new Error("Choose a photo from your own post.");
    const file = await context.supabase.storage.from("community-photos").download(data.photoPath);
    if (file.error || !file.data || !["image/jpeg", "image/png", "image/webp"].includes(file.data.type)) throw new Error("Upload a JPG, PNG or WebP photo first.");
  }
  if (!data.anonymous) {
    const { data: profile } = await context.supabase.from("profiles").select("is_public").eq("id", context.userId).maybeSingle();
    if (!profile?.is_public) throw new Error("Save your community profile first, or post anonymously.");
  }
  const { data: post, error } = await context.supabase.from("community_posts").insert({ is_anonymous: data.anonymous, title: data.title, body: data.body, user_id: context.userId, photo_path: data.photoPath ?? null, photo_alt: data.photoAlt ?? "", flavours: data.flavours, topic: data.topic, tip: data.tip }).select("id").single();
  if (error) throw new Error("Your idea could not be shared. Please try again.");
  return post;
});
export const removeCommunityPost = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).strict().parse(input)).handler(async ({ data, context }) => {
  const { data: post } = await context.supabase.from("community_posts").select("photo_path").eq("id", data.id).eq("user_id", context.userId).maybeSingle();
  const { error } = await context.supabase.from("community_posts").delete().eq("id", data.id).eq("user_id", context.userId);
  if (error) throw new Error("Your post could not be removed. Please try again.");
  if (post?.photo_path) await context.supabase.storage.from("community-photos").remove([post.photo_path]);
  return { ok: true };
});