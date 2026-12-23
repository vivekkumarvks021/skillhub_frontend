import { z } from "zod";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

export const jobApplicationSchema = z.object({
  resume: z
    .custom(
      (value) =>
        typeof FileList !== "undefined" &&
        value instanceof FileList &&
        value.length === 1,
      "Resume is required",
    )
    .transform((files) => files[0])
    .refine(
      (file) =>
        file.type === "application/pdf" &&
        file.name.toLowerCase().endsWith(".pdf"),
      "Only PDF files are allowed",
    )
    .refine(
      (file) => file.size > 0 && file.size <= MAX_FILE_SIZE,
      "Resume must be a non-empty PDF of maximum 5 MB",
    ),

  coverLetter: z
    .string()
    .trim()
    .max(3000, "Cover letter cannot exceed 3000 characters"),
});
