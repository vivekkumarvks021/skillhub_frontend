import { z } from "zod";

export const postSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, "Post content is required")
    .max(3000, "Post cannot exceed 3000 characters"),
});

export const commentSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, "Comment is required")
    .max(1000, "Comment cannot exceed 1000 characters"),
});
