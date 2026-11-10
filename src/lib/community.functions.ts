import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { communityPostSchema, profileSchema, replySchema } from "./community";

export const getCommunityPosts = createServerFn({ method: "GET" }).handler(async () => {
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
  const { data, error } = await client.from("community_posts").select("id,user_id,title,body,created_at,photo_path,photo_alt,flavours,topic,tip").order("created_at", { ascending: false }).limit(100);
  if (error) throw new Error("Community could not be loaded. Please try again.");
  const ids = data.map((post) => post.id);
  const repliesResult = ids.length ? await client.from("community_replies").select("id,post_id,user_id,body,created_at").in("post_id", ids).order("created_at") : { data: [], error: null };
  if (repliesResult.error) throw new Error("Replies could not be loaded. Please try again.");
  const replies = repliesResult.data ?? [];
  const memberIds = [...new Set([...data.map((post) => post.user_id), ...replies.map((reply) => reply.user_id)])];
  const profileResult = memberIds.length ? await client.from("profiles").select("id,display_name,bio,avatar_url").in("id", memberIds) : { data: [], error: null };
  if (profileResult.error) throw new Error("Community profiles could not be loaded.");
  const profiles = profileResult.data ?? [];
  return Promise.all(data.map(async (post) => {
    const signed = post.photo_path ? await client.storage.from("community-photos").createSignedUrl(post.photo_path, 3600) : null;
    return { ...post, profile: profiles.find((profile) => profile.id === post.user_id) ?? null, replies: replies.filter((reply) => reply.post_id === post.id).map((reply) => ({ ...reply, profile: profiles.find((profile) => profile.id === reply.user_id) ?? null })), photoUrl: signed?.data?.signedUrl?.replace(url, import.meta.env['VITE_SUPABASE_URL']) ?? null };
  }));
});
export const getMyCommunityProfile = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data, error } = await context.supabase.from("profiles").select("id,display_name,bio,avatar_url").eq("id", context.userId).maybeSingle();
  if (error) throw new Error("Your profile could not be loaded.");
  return data;
});
export const saveCommunityProfile = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: unknown) => profileSchema.parse(input)).handler(async ({ data, context }) => {
  const { error } = await context.supabase.from("profiles").upsert({ id: context.userId, display_name: data.displayName, bio: data.bio, avatar_url: data.avatarUrl });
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
  const { data: post, error } = await context.supabase.from("community_posts").insert({ title: data.title, body: data.body, user_id: context.userId, photo_path: data.photoPath ?? null, photo_alt: data.photoAlt ?? "", flavours: data.flavours, topic: data.topic, tip: data.tip }).select("id").single();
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