import { z } from "zod";
import type { PastOrder } from "./store";
export const COMMUNITY_TOPICS = ["Creative stories", "Creative blocks", "Works in progress"] as const;
export const profileSchema = z.object({ displayName: z.string().trim().min(1).max(80), bio: z.string().trim().max(300), avatarUrl: z.union([z.literal(""), z.string().url().refine((url) => url.startsWith("https://"), "Use an HTTPS photo address.")]) }).strict();
export const replySchema = z.object({ postId: z.string().uuid(), body: z.string().trim().min(1).max(1000), consent: z.literal(true) }).strict();
export type CommunityProfile = { id: string; display_name: string; bio: string; avatar_url: string };
export function orderStory(entry: PastOrder) {
  return { title: (entry.order.idea.trim() || "My creative flavour").slice(0, 120), flavours: entry.order.flavors, body: "", tip: "" };
}
export const communityPostSchema = z.object({
  title: z.string().trim().min(1).max(120),
  body: z.string().trim().max(3000),
  photoPath: z.string().regex(/^[0-9a-f-]{36}\/[0-9a-f-]{36}\.(jpg|jpeg|png|webp)$/).nullable().optional(),
  photoAlt: z.string().trim().max(300).optional(),
  consent: z.literal(true),
  flavours: z.array(z.enum(["tinker", "reflect", "spark", "express"])).max(4).default([]),
  topic: z.enum(COMMUNITY_TOPICS).default("Creative stories"),
  tip: z.string().trim().max(600).default(""),
}).strict().refine((value) => value.body.length > 0 || !!value.photoPath, { message: "Add words or a photo." });