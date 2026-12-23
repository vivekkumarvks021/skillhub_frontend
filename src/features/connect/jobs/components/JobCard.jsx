import { Building2, MapPin, BriefcaseBusiness } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "cn";

import JobSaveButton from "./JobSaveButton";
import JobApplyButton from "./JobApplyButton";

const JobCard = ({ job, isSelected = false, onSelect }) => {
  return (
    <article
      className={cn(
        "flex flex-col gap-3 rounded-lg border p-4 transition-colors",
        isSelected ? "border-primary bg-primary/5" : "hover:border-primary/50",
      )}
    >
      {/* Job Information and Save Button */}
      <div className="flex items-start gap-2">
        <button
          type="button"
          className="flex min-w-0 flex-1 flex-col gap-3 text-left"
          onClick={() => onSelect?.(job._id)}
        >
          {/* Company and Job Title */}
          <span className="flex items-center gap-3">
            {job.company?.logoUrl ? (
              <img
                src={job.company.logoUrl}
                alt={job.company.name}
                className="size-10 shrink-0 rounded-md object-contain"
              />
            ) : (
              <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted">
                <Building2 className="size-5" />
              </span>
            )}

            <span className="min-w-0">
              <span className="block font-semibold">{job.title}</span>

              <span className="block text-sm text-muted-foreground">
                {job.company?.name}
              </span>
            </span>
          </span>

          {/* Location and Experience */}
          <span className="flex flex-wrap gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <MapPin className="size-4" />
              {job.location || "Remote"}
            </span>

            {job.experience && (
              <span className="flex items-center gap-1">
                <BriefcaseBusiness className="size-4" />
                {job.experience.min}-{job.experience.max} years
              </span>
            )}
          </span>

          {/* Employment Type and Work Mode */}
          <span className="flex flex-wrap gap-2">
            <Badge variant="secondary" className="capitalize">
              {job.employmentType.replaceAll("_", " ")}
            </Badge>

            <Badge variant="secondary" className="capitalize">
              {job.workMode}
            </Badge>
          </span>

          {/* Salary */}
          {job.salary?.isDisclosed && (
            <span className="text-sm font-medium">
              ₹{job.salary.min / 100000} - {job.salary.max / 100000} LPA
            </span>
          )}
        </button>

        {/* Save / Unsave Job */}
        <JobSaveButton jobId={job._id} isSaved={Boolean(job.isSaved)} />
      </div>

      {/* Job Actions */}
      <div className="flex items-center gap-2 border-t pt-3">
        <Button
          variant="outline"
          className="flex-1"
          onClick={() => onSelect?.(job._id)}
        >
          View Details
        </Button>

        <JobApplyButton job={job} className="flex-1" />
      </div>
    </article>
  );
};

export default JobCard;
