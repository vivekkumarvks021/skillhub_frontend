import { Badge } from "@/components/ui/badge";

import { useGetJobDetailsQuery } from "../services/jobApi";
import JobSaveButton from "./JobSaveButton";

const JobDetails = ({ jobId }) => {
  const {
    currentData: job,
    isFetching,
    isError,
  } = useGetJobDetailsQuery(jobId);

  if (isFetching && !job) {
    return <div className="p-5">Loading job details...</div>;
  }

  if (isError || !job) {
    return <div className="p-5">Job is unavailable.</div>;
  }

  return (
    <div className="flex flex-col gap-5 rounded-lg border p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">{job.title}</h2>

          <p className="text-sm text-muted-foreground">
            {job.company?.name} · {job.location || "Remote"}
          </p>
        </div>

        <JobSaveButton jobId={job._id} isSaved={job.isSaved} />
      </div>

      <div className="flex flex-wrap gap-2">
        <Badge variant="secondary" className="capitalize">
          {job.employmentType.replaceAll("_", " ")}
        </Badge>

        <Badge variant="secondary" className="capitalize">
          {job.workMode}
        </Badge>

        <Badge variant="secondary">
          {job.experience.min}-{job.experience.max} years
        </Badge>
      </div>

      <p className="text-sm font-medium">
        {job.salary
          ? `₹${job.salary.min / 100000} - ${job.salary.max / 100000} LPA`
          : "Salary not disclosed"}
      </p>

      <div className="border-t pt-4">
        <h3 className="mb-3 font-semibold">About the job</h3>

        <p className="whitespace-pre-wrap text-sm leading-relaxed">
          {job.description}
        </p>
      </div>

      <div>
        <h3 className="mb-3 font-semibold">Required Skills</h3>

        <div className="flex flex-wrap gap-2">
          {job.skills.map((skill) => (
            <Badge key={skill} variant="outline">
              {skill}
            </Badge>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-2 font-semibold">About the Company</h3>

        <p className="text-sm text-muted-foreground">
          {job.company?.description}
        </p>
      </div>
    </div>
  );
};

export default JobDetails;
