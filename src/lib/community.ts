import { z } from "zod";
export const communityPostSchema = z.object({
  title: z.string().trim().min(1).max(120),
  body: z.string().trim().max(3000),
  photoPath: z.string().regex(/^[0-9a-f-]{36}\/[0-9a-f-]{36}\.(jpg|jpeg|png|webp)$/).nullable().optional(),
  photoAlt: z.string().trim().max(300).optional(),
  consent: z.literal(true),
}).strict().refine((value) => value.body.length > 0 || !!value.photoPath, { message: "Add words or a photo." });