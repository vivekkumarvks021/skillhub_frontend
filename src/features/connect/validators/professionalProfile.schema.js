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

const profileUrlSchema = z
  .string()
  .trim()
  .max(2048)
  .refine((value) => {
    if (!value) return true;

    try {
      const url = new URL(value);

      return ["http:", "https:"].includes(url.protocol);
    } catch {
      return false;
    }
  }, "Please enter a valid URL");

export const editProfessionalProfileSchema = z.object({
  headline: z.string().trim().min(1, "Headline is required").max(220),

  location: z.string().trim().min(1, "Location is required").max(150),
  profileImageUrl: profileUrlSchema,

  coverImageUrl: profileUrlSchema,

  openToWork: z.boolean(),

  isPublic: z.boolean(),
});

export const EXPERIENCE_EMPLOYMENT_TYPES = [
  { value: "full-time", label: "Full-time" },
  { value: "part-time", label: "Part-time" },
  { value: "contract", label: "Contract" },
  { value: "internship", label: "Internship" },
  { value: "freelance", label: "Freelance" },
];

const experienceDateSchema = z.string().refine((value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(value);

  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}, "Please select a valid date");

export const experienceSchema = z
  .object({
    designation: z.string().trim().min(1, "Designation is required").max(100),

    companyName: z.string().trim().min(1, "Company name is required").max(150),

    employmentType: z.enum(
      EXPERIENCE_EMPLOYMENT_TYPES.map(({ value }) => value),
    ),

    location: z.string().trim().max(150),

    startDate: experienceDateSchema,

    endDate: z.union([experienceDateSchema, z.literal("")]),

    isCurrentlyWorking: z.boolean(),

    description: z.string().trim().max(2000),
  })
  .superRefine((data, ctx) => {
    if (data.isCurrentlyWorking) return;

    if (!data.endDate) {
      ctx.addIssue({
        code: "custom",
        path: ["endDate"],
        message: "End date is required",
      });

      return;
    }

    if (data.endDate < data.startDate) {
      ctx.addIssue({
        code: "custom",
        path: ["endDate"],
        message: "End date cannot be before start date",
      });
    }
  });

const educationDateSchema = z.string().refine((value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(value);

  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}, "Please select a valid date");

export const educationSchema = z
  .object({
    institution: z.string().trim().min(1, "Institution name is required"),

    degree: z.string().trim().min(1, "Degree is required"),

    fieldOfStudy: z.string().trim(),

    startDate: educationDateSchema,

    endDate: z.union([educationDateSchema, z.literal("")]),

    description: z.string().trim(),
  })
  .superRefine((data, ctx) => {
    if (data.endDate && data.endDate < data.startDate) {
      ctx.addIssue({
        code: "custom",
        path: ["endDate"],
        message: "End date cannot be before start date",
      });
    }
  });

export const manageSkillsSchema = z.object({
  skills: z
    .array(
      z
        .string()
        .trim()
        .min(1, "Skill cannot be empty")
        .max(80, "Skill cannot exceed 80 characters"),
    )
    .max(50, "You can add a maximum of 50 skills")
    .refine(
      (skills) =>
        new Set(skills.map((skill) => skill.trim().toLowerCase())).size ===
        skills.length,
      "Duplicate skills are not allowed",
    ),
});

export const editAboutSchema = z.object({
  about: z.string().trim().max(2600, "About cannot exceed 2600 characters"),
});

export const editSocialLinksSchema = z.object({
  socialLinks: z.object({
    linkedin: profileUrlSchema,
    github: profileUrlSchema,
    portfolio: profileUrlSchema,
  }),
});
