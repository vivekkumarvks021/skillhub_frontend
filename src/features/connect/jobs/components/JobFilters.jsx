import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const selectClassName =
  "h-9 rounded-md border border-input bg-background px-3 text-sm";

const JobFilters = ({ filters, onChange }) => {
  const handleSubmit = (event) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    onChange(Object.fromEntries(formData));
  };

  return (
    <form
      onSubmit={handleSubmit}
      key={JSON.stringify(filters)}
      className="flex flex-wrap items-center gap-3"
    >
      <Input
        name="search"
        placeholder="Search jobs or skills"
        defaultValue={filters.search || ""}
        className="flex-1 min-w-48"
      />

      <Input
        name="location"
        placeholder="Location"
        defaultValue={filters.location || ""}
        className="w-full sm:w-36"
      />

      <select
        name="workMode"
        aria-label="Work mode"
        defaultValue={filters.workMode || ""}
        className={selectClassName}
      >
        <option value="">Work mode</option>
        <option value="remote">Remote</option>
        <option value="hybrid">Hybrid</option>
        <option value="onsite">Onsite</option>
      </select>

      <select
        name="employmentType"
        aria-label="Employment type"
        defaultValue={filters.employmentType || ""}
        className={selectClassName}
      >
        <option value="">Employment type</option>
        <option value="full_time">Full-time</option>
        <option value="part_time">Part-time</option>
        <option value="contract">Contract</option>
        <option value="internship">Internship</option>
        <option value="freelance">Freelance</option>
      </select>

      <Input
        type="number"
        name="experience"
        min={0}
        placeholder="Experience (years)"
        defaultValue={filters.experience || ""}
        className="w-40"
      />

      <Button type="submit">Search</Button>

      <Button type="button" variant="outline" onClick={() => onChange({})}>
        Reset
      </Button>
    </form>
  );
};

export default JobFilters;
