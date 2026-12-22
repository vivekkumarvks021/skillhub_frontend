import { Input } from "@/components/ui/input";

const selectClassName =
  "h-9 w-full rounded-md border border-input bg-background px-3 text-sm";

const FormField = ({ label, error, children }) => (
  <label className="flex flex-col gap-2">
    <span className="text-sm font-medium">{label}</span>

    {children}

    {error && <span className="text-xs text-destructive">{error.message}</span>}
  </label>
);

const JobForm = ({ register, errors }) => {
  return (
    <div className="space-y-4">
      <FormField label="Job Title" error={errors.title}>
        <Input placeholder="Senior Frontend Developer" {...register("title")} />
      </FormField>

      <FormField label="Job Description" error={errors.description}>
        <textarea
          rows={5}
          className="rounded-md border bg-background p-3 text-sm"
          placeholder="Enter job responsibilities and requirements"
          {...register("description")}
        />
      </FormField>

      <FormField label="Required Skills" error={errors.skills}>
        <Input
          placeholder="React.js, TypeScript, Redux"
          {...register("skills")}
        />
      </FormField>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Employment Type" error={errors.employmentType}>
          <select className={selectClassName} {...register("employmentType")}>
            <option value="full_time">Full-time</option>
            <option value="part_time">Part-time</option>
            <option value="contract">Contract</option>
            <option value="internship">Internship</option>
            <option value="freelance">Freelance</option>
          </select>
        </FormField>

        <FormField label="Work Mode" error={errors.workMode}>
          <select className={selectClassName} {...register("workMode")}>
            <option value="onsite">Onsite</option>
            <option value="hybrid">Hybrid</option>
            <option value="remote">Remote</option>
          </select>
        </FormField>
      </div>

      <FormField label="Location" error={errors.location}>
        <Input placeholder="Gurugram, Haryana" {...register("location")} />
      </FormField>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          label="Minimum Experience (Years)"
          error={errors.minExperience}
        >
          <Input type="number" min={0} {...register("minExperience")} />
        </FormField>

        <FormField
          label="Maximum Experience (Years)"
          error={errors.maxExperience}
        >
          <Input type="number" min={0} {...register("maxExperience")} />
        </FormField>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Minimum Annual Salary (₹)" error={errors.minSalary}>
          <Input
            type="number"
            min={0}
            placeholder="1500000"
            {...register("minSalary")}
          />
        </FormField>

        <FormField label="Maximum Annual Salary (₹)" error={errors.maxSalary}>
          <Input
            type="number"
            min={0}
            placeholder="2000000"
            {...register("maxSalary")}
          />
        </FormField>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" {...register("isSalaryDisclosed")} />
        Display salary to candidates
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Vacancies" error={errors.vacancies}>
          <Input type="number" min={1} {...register("vacancies")} />
        </FormField>

        <FormField
          label="Application Deadline"
          error={errors.applicationDeadline}
        >
          <Input type="date" {...register("applicationDeadline")} />
        </FormField>
      </div>
    </div>
  );
};

export default JobForm;
