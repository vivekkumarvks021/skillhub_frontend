import { z } from "zod";

export const COMPANY_SIZES = [
  "1-10",
  "11-50",
  "51-200",
  "201-500",
  "501-1000",
  "1000+",
];

// ==========================================
// Common Validation Rules
// ==========================================

const nameSchema = z
  .string()
  .trim()
  .min(2, "Name must be at least 2 characters.")
  .max(100, "Name cannot exceed 100 characters.");

const designationSchema = z
  .string()
  .trim()
  .min(2, "Designation must be at least 2 characters.")
  .max(100, "Designation cannot exceed 100 characters.");

const phoneSchema = z
  .string()
  .trim()
  .refine((value) => value === "" || /^\+?[1-9]\d{7,14}$/.test(value), {
    message: "Please enter a valid phone number.",
  })
  .optional();

const foundedYearSchema = z.preprocess((value) => {
  if (value === "" || value === undefined || value === null) {
    return undefined;
  }

  return Number(value);
}, z.number().int("Founded year must be a whole number.").min(1800, "Founded year cannot be before 1800.").max(new Date().getFullYear(), "Founded year cannot be in the future.").optional());

// ==========================================
// Reusable Company Schema
// ==========================================

export const companySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Company name must be at least 2 characters.")
    .max(150, "Company name cannot exceed 150 characters."),

  website: z
    .string()
    .trim()
    .min(1, "Company website is required.")
    .url("Please enter a valid website URL.")
    .refine((value) => /^https?:\/\//i.test(value), {
      message: "Website must use HTTP or HTTPS.",
    }),

  industry: z
    .string()
    .trim()
    .min(2, "Industry is required.")
    .max(100, "Industry cannot exceed 100 characters."),

  companySize: z.string().refine((value) => COMPANY_SIZES.includes(value), {
    message: "Please select a valid company size.",
  }),

  headquarters: z
    .string()
    .trim()
    .min(2, "Headquarters is required.")
    .max(150, "Headquarters cannot exceed 150 characters."),

  foundedYear: foundedYearSchema,

  description: z
    .string()
    .trim()
    .max(2000, "Company description cannot exceed 2000 characters.")
    .optional(),
});

// ==========================================
// Base Employer Schema
// ==========================================

const employerBaseSchema = z.object({
  name: nameSchema,

  designation: designationSchema,

  phone: phoneSchema,

  company: companySchema,
});

// ==========================================
// Employer Registration Schema
// ==========================================

export const employerRegisterSchema = employerBaseSchema
  .extend({
    email: z
      .string()
      .trim()
      .email("Please enter a valid email address.")
      .max(254, "Email is too long.")
      .transform((value) => value.toLowerCase()),

    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .max(64, "Password cannot exceed 64 characters."),

    confirmPassword: z.string().min(1, "Please confirm your password."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

// ==========================================
// Employer Profile Update Schema
// ==========================================

export const employerUpdateSchema = employerBaseSchema.extend({
  company: companySchema.partial().optional(),
});
