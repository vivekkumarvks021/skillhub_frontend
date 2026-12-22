import { Building2, MapPin, BriefcaseBusiness } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "cn";

import JobSaveButton from "./JobSaveButton";

const JobCard = ({ job, isSelected, onSelect }) => {
  return (
    <article
      className={cn(
        "flex items-start gap-2 rounded-lg border p-4",
        isSelected ? "border-primary bg-primary/5" : "hover:border-primary/50",
      )}
    >
      <button
        type="button"
        className="flex min-w-0 flex-1 flex-col gap-3 text-left"
        onClick={() => onSelect(job._id)}
      >
        <div className="flex items-center gap-3">
          {job.company?.logoUrl ? (
            <img
              src={job.company.logoUrl}
              alt={job.company.name}
              className="size-10 rounded-md object-contain"
            />
          ) : (
            <div className="flex size-10 items-center justify-center rounded-md bg-muted">
              <Building2 className="size-5" />
            </div>
          )}

          <div className="min-w-0">
            <h3 className="font-semibold">{job.title}</h3>
            <p className="text-sm text-muted-foreground">{job.company?.name}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <MapPin className="size-4" />
            {job.location || "Remote"}
          </span>

          <span className="flex items-center gap-1">
            <BriefcaseBusiness className="size-4" />
            {job.experience.min}-{job.experience.max} years
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary" className="capitalize">
            {job.employmentType.replaceAll("_", " ")}
          </Badge>

          <Badge variant="secondary" className="capitalize">
            {job.workMode}
          </Badge>
        </div>

        {job.hasApplied && (
          <Badge variant="outline" className="w-fit capitalize">
            {job.applicationStatus.replaceAll("_", " ")}
          </Badge>
        )}
      </button>

      <JobSaveButton jobId={job._id} isSaved={job.isSaved} />
    </article>
  );
};

export default JobCard;
