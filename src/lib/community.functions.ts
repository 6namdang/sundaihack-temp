import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { communityPostSchema } from "./community";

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
  const { data, error } = await client.from("community_posts").select("id,user_id,title,body,created_at").order("created_at", { ascending: false }).limit(100);
  if (error) throw new Error("Community could not be loaded. Please try again.");
  return data;
});
export const publishCommunityPost = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: unknown) => communityPostSchema.parse(input)).handler(async ({ data, context }) => {
  const { data: post, error } = await context.supabase.from("community_posts").insert({ title: data.title, body: data.body, user_id: context.userId }).select("id").single();
  if (error) throw new Error("Your idea could not be shared. Please try again.");
  return post;
});
export const removeCommunityPost = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).strict().parse(input)).handler(async ({ data, context }) => {
  const { error } = await context.supabase.from("community_posts").delete().eq("id", data.id).eq("user_id", context.userId);
  if (error) throw new Error("Your post could not be removed. Please try again.");
  return { ok: true };
});