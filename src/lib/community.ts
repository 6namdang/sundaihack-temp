import { z } from "zod";
export const communityPostSchema = z.object({
  title: z.string().trim().min(1).max(120),
  body: z.string().trim().min(1).max(3000),
  consent: z.literal(true),
}).strict();