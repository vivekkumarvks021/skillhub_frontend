import { z } from "zod";

export const createProfessionalProfileSchema = z.object({
  headline: z
    .string()
    .trim()
    .min(1, "Headline is required")
    .max(220, "Maximum 220 characters allowed"),

  location: z
    .string()
    .trim()
    .min(1, "Location is required")
    .max(150, "Maximum 150 characters allowed"),

  about: z.string().trim().max(2600, "Maximum 2600 characters allowed"),

  skills: z
    .string()
    .transform((value) =>
      value
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean),
    )
    .pipe(
      z
        .array(z.string().max(80))
        .max(50, "Maximum 50 skills allowed")
        .refine(
          (skills) =>
            new Set(skills.map((skill) => skill.toLowerCase())).size ===
            skills.length,
          "Duplicate skills are not allowed",
        ),
    ),

  openToWork: z.boolean(),

  isPublic: z.boolean(),
});
