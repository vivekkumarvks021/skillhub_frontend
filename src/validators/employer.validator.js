import { z } from "zod";

export const COMPANY_SIZES = [
  "1-10",
  "11-50",
  "51-200",
  "201-500",
  "501-1000",
  "1000+",
];

const currentYear = new Date().getFullYear();

export const employerRegisterSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must contain at least 2 characters")
      .max(100, "Name cannot exceed 100 characters"),

    email: z
      .string()
      .trim()
      .email("Please enter a valid email address")
      .transform((value) => value.toLowerCase()),

    password: z
      .string()
      .min(8, "Password must contain at least 8 characters")
      .max(72, "Password cannot exceed 72 characters"),

    confirmPassword: z.string().min(1, "Please confirm your password"),

    designation: z
      .string()
      .trim()
      .min(2, "Designation is required")
      .max(100, "Designation cannot exceed 100 characters"),

    phone: z
      .string()
      .trim()
      .refine(
        (value) => value === "" || /^\+?[1-9]\d{7,14}$/.test(value),
        "Please enter a valid phone number",
      )
      .transform((value) => value || undefined),

    company: z.object({
      name: z.string().trim().min(2, "Company name is required").max(150),

      website: z
        .string()
        .trim()
        .url("Please enter a valid company website")
        .refine(
          (value) => /^https?:\/\//i.test(value),
          "Website must start with http:// or https://",
        ),

      industry: z.string().trim().min(2, "Industry is required").max(100),

      companySize: z
        .string()
        .refine(
          (value) => COMPANY_SIZES.includes(value),
          "Please select company size",
        ),

      headquarters: z
        .string()
        .trim()
        .min(2, "Headquarters is required")
        .max(150),

      foundedYear: z.preprocess(
        (value) =>
          value === "" || value === undefined ? undefined : Number(value),

        z
          .number()
          .int("Founded year must be a whole number")
          .min(1800, "Founded year cannot be before 1800")
          .max(currentYear, "Founded year cannot be in the future")
          .optional(),
      ),

      description: z
        .string()
        .trim()
        .max(2000, "Description cannot exceed 2000 characters")
        .transform((value) => value || undefined),
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });
