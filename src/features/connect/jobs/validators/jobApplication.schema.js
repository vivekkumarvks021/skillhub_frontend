import { z } from "zod";

export const jobApplicationSchema = z.object({
  resumeUrl: z
    .string()
    .trim()
    .max(2048)
    .refine((value) => {
      if (!value) return true;

      try {
        const url = new URL(value);

        return url.protocol === "https:" && !url.username && !url.password;
      } catch {
        return false;
      }
    }, "Enter a valid HTTPS resume URL"),

  coverLetter: z
    .string()
    .trim()
    .max(3000, "Cover letter cannot exceed 3000 characters"),
});
