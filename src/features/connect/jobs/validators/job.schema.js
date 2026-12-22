import { z } from "zod";

const numberField = (schema) =>
  z.preprocess(
    (value) => (value === "" || value == null ? undefined : Number(value)),
    schema,
  );

export const jobSchema = z
  .object({
    title: z.string().trim().min(1, "Job title is required").max(150),

    description: z
      .string()
      .trim()
      .min(1, "Job description is required")
      .max(15000),

    skills: z
      .string()
      .refine(
        (value) => value.split(",").some((skill) => skill.trim()),
        "At least one skill is required",
      ),

    employmentType: z.enum([
      "full_time",
      "part_time",
      "contract",
      "internship",
      "freelance",
    ]),

    workMode: z.enum(["remote", "hybrid", "onsite"]),

    location: z.string().trim().max(150),

    minExperience: numberField(z.number().min(0)),
    maxExperience: numberField(z.number().min(0)),

    minSalary: numberField(z.number().min(0).optional()),
    maxSalary: numberField(z.number().min(0).optional()),

    isSalaryDisclosed: z.boolean(),

    vacancies: numberField(z.number().int().min(1)),

    applicationDeadline: z
      .string()
      .refine(
        (value) => !value || new Date(`${value}T23:59:59`) > new Date(),
        "Deadline must be a future date",
      ),
  })
  .superRefine((data, ctx) => {
    if (data.workMode !== "remote" && !data.location) {
      ctx.addIssue({
        code: "custom",
        path: ["location"],
        message: "Location is required",
      });
    }

    if (data.maxExperience < data.minExperience) {
      ctx.addIssue({
        code: "custom",
        path: ["maxExperience"],
        message: "Maximum experience must be greater than or equal to minimum",
      });
    }

    if (
      data.minSalary !== undefined ||
      data.maxSalary !== undefined ||
      data.isSalaryDisclosed
    ) {
      if (
        data.minSalary === undefined ||
        data.maxSalary === undefined ||
        data.maxSalary < data.minSalary
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["maxSalary"],
          message: "Enter a valid minimum and maximum salary",
        });
      }
    }
  });
