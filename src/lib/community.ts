import { z } from "zod";
import type { PastOrder } from "./store";
export const COMMUNITY_TOPICS = ["Creative stories", "Creative blocks", "Works in progress"] as const;
const FLAVOR_ID = "(tinker|reflect|spark|express)";
export const GELATO_AVATAR = new RegExp(`^gelato:${FLAVOR_ID}(,${FLAVOR_ID}){0,3}$`);
/** Avatar value for a generated gelato avatar built from a creative flavour pattern. */
export function gelatoAvatar(flavours: string[]) { return `gelato:${(flavours.length ? flavours : ["tinker"]).slice(0, 4).join(",")}`; }
export function parseGelatoAvatar(value: string | null | undefined) { return value && GELATO_AVATAR.test(value) ? value.slice(7).split(",") as ("tinker" | "reflect" | "spark" | "express")[] : null; }
export const ANONYMOUS_NAME = "Anonymous creator";
export const profileSchema = z.object({ displayName: z.string().trim().min(1).max(80), bio: z.string().trim().max(300), avatarUrl: z.union([z.literal(""), z.string().regex(GELATO_AVATAR), z.string().url().refine((url) => url.startsWith("https://"), "Use an HTTPS photo address.")]) }).strict();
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
  anonymous: z.boolean().default(false),
  flavours: z.array(z.enum(["tinker", "reflect", "spark", "express"])).max(4).default([]),
  topic: z.enum(COMMUNITY_TOPICS).default("Creative stories"),
  tip: z.string().trim().max(600).default(""),
}).strict().refine((value) => value.body.length > 0 || !!value.photoPath, { message: "Add words or a photo." });