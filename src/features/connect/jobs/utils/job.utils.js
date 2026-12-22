const formatDateInput = (value) => {
  if (!value) return "";

  const date = new Date(value);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

export const getJobFormValues = (job) => ({
  title: job?.title ?? "",
  description: job?.description ?? "",
  skills: job?.skills?.join(", ") ?? "",
  employmentType: job?.employmentType ?? "full_time",
  workMode: job?.workMode ?? "onsite",
  location: job?.location ?? "",
  minExperience: job?.experience?.min ?? 0,
  maxExperience: job?.experience?.max ?? 0,
  minSalary: job?.salary?.min ?? "",
  maxSalary: job?.salary?.max ?? "",
  isSalaryDisclosed: job?.salary?.isDisclosed ?? false,
  vacancies: job?.vacancies ?? 1,
  applicationDeadline: formatDateInput(job?.applicationDeadline),
});

export const getJobPayload = (values) => ({
  title: values.title,
  description: values.description,

  skills: [
    ...new Set(
      values.skills
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean),
    ),
  ],

  employmentType: values.employmentType,
  workMode: values.workMode,

  ...(values.location && {
    location: values.location,
  }),

  experience: {
    min: values.minExperience,
    max: values.maxExperience,
  },

  ...(values.minSalary !== undefined && {
    salary: {
      min: values.minSalary,
      max: values.maxSalary,
      isDisclosed: values.isSalaryDisclosed,
    },
  }),

  vacancies: values.vacancies,

  ...(values.applicationDeadline && {
    applicationDeadline: new Date(
      `${values.applicationDeadline}T23:59:59`,
    ).toISOString(),
  }),
});
