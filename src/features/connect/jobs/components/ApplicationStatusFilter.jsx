import { JOB_APPLICATION_STATUS } from "../constants/jobApplication.constants";

const ApplicationStatusFilter = ({ value, onChange }) => (
  <select
    aria-label="Application status"
    value={value}
    onChange={(event) => onChange(event.target.value)}
    className="h-9 rounded-md border bg-background px-3 text-sm capitalize"
  >
    <option value="">All Applications</option>

    {Object.values(JOB_APPLICATION_STATUS).map((status) => (
      <option key={status} value={status}>
        {status.replaceAll("_", " ")}
      </option>
    ))}
  </select>
);

export default ApplicationStatusFilter;
