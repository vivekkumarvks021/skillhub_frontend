import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

import JobSaveButton from "../components/JobSaveButton";
import JobsPagination from "../components/JobsPagination";

import { useGetSavedJobsQuery } from "../services/jobApi";

const SavedJobsPage = () => {
  const navigate = useNavigate();

  const [page, setPage] = useState(1);

  const {
    currentData: data,
    isFetching,
    isError,
  } = useGetSavedJobsQuery({
    page,
    limit: 12,
  });

  const savedJobs = data?.savedJobs || [];

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Saved Jobs</h2>

      {isFetching && !data && <p>Loading saved jobs...</p>}

      {isError && <p>Failed to fetch saved jobs.</p>}

      {!isFetching && !isError && !savedJobs.length && (
        <p>You have not saved any jobs yet.</p>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {savedJobs.map(({ _id, job, isAvailable }) => (
          <div key={_id} className="space-y-3 rounded-lg border p-4">
            {job ? (
              <>
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold">{job.title}</h3>

                    <p className="text-sm text-muted-foreground">
                      {job.company?.name}
                    </p>
                  </div>

                  <JobSaveButton jobId={job._id} isSaved />
                </div>

                <p className="text-sm text-muted-foreground">
                  {job.location || "Remote"}
                </p>

                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary" className="capitalize">
                    {job.employmentType.replaceAll("_", " ")}
                  </Badge>

                  <Badge variant="secondary" className="capitalize">
                    {job.workMode}
                  </Badge>
                </div>

                {isAvailable ? (
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() =>
                      navigate(`/dashboard/connect/jobs/browse/${job._id}`)
                    }
                  >
                    View Job
                  </Button>
                ) : (
                  <Badge variant="destructive">Job unavailable</Badge>
                )}
              </>
            ) : (
              <p>This job is no longer available.</p>
            )}
          </div>
        ))}
      </div>

      <JobsPagination
        page={page}
        totalPages={data?.pagination?.totalPages}
        onPageChange={setPage}
      />
    </div>
  );
};

export default SavedJobsPage;
