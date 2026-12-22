import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import CommonDialog from "@/components/common/CommonDialog";

import JobEditorDialog from "../components/JobEditorDialog";

import {
  useGetEmployerJobsQuery,
  usePublishJobMutation,
  useCloseJobMutation,
} from "../services/jobApi";

const ManageJobsPage = () => {
  const navigate = useNavigate();

  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [editor, setEditor] = useState(null);
  const [closingJob, setClosingJob] = useState(null);
  const [actionError, setActionError] = useState("");

  const { data, isLoading, isError, error } = useGetEmployerJobsQuery({
    page,
    limit: 10,
    status,
  });

  const [publishJob, { isLoading: isPublishing }] = usePublishJobMutation();

  const [closeJob, { isLoading: isClosing }] = useCloseJobMutation();

  const jobs = data?.jobs || [];
  const pagination = data?.pagination;

  const handlePublish = async (jobId) => {
    setActionError("");

    try {
      await publishJob(jobId).unwrap();
    } catch (error) {
      setActionError(error?.data?.message || "Unable to publish job");
    }
  };

  const handleClose = async () => {
    if (!closingJob) return;

    setActionError("");

    try {
      await closeJob(closingJob._id).unwrap();
      setClosingJob(null);
    } catch (error) {
      setActionError(error?.data?.message || "Unable to close job");
    }
  };

  if (isError) {
    return (
      <p className="text-sm text-destructive">
        {error?.data?.message || "Unable to fetch jobs"}
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">My Job Postings</h2>

        <Button onClick={() => setEditor({ job: null })}>
          <Plus className="size-4" />
          Post Job
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {["", "draft", "published", "closed"].map((value) => (
          <Button
            key={value}
            variant={status === value ? "default" : "outline"}
            className="capitalize"
            onClick={() => {
              setStatus(value);
              setPage(1);
            }}
          >
            {value || "All Jobs"}
          </Button>
        ))}
      </div>

      {actionError && <p className="text-sm text-destructive">{actionError}</p>}

      {isLoading && <p>Loading jobs...</p>}

      {!isLoading && !jobs.length && <p>No jobs found.</p>}

      {jobs.map((job) => (
        <div
          key={job._id}
          className="flex flex-col justify-between gap-4 rounded-lg border p-4 md:flex-row md:items-center"
        >
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-semibold">{job.title}</h3>

              <Badge variant="outline" className="capitalize">
                {job.status}
              </Badge>
            </div>

            <p className="text-sm text-muted-foreground">
              {job.location || "Remote"} · {job.workMode}
            </p>

            <p className="text-sm text-muted-foreground">
              {job.vacancies} vacancies
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {job.status !== "closed" && (
              <Button variant="outline" onClick={() => setEditor({ job })}>
                Edit
              </Button>
            )}

            {job.status === "draft" && (
              <Button
                disabled={isPublishing}
                onClick={() => handlePublish(job._id)}
              >
                Publish
              </Button>
            )}

            {job.status === "published" && (
              <Button variant="destructive" onClick={() => setClosingJob(job)}>
                Close
              </Button>
            )}

            {job.status !== "draft" && (
              <Button
                variant="outline"
                onClick={() => navigate(`${job._id}/applicants`)}
              >
                View Applicants
              </Button>
            )}
          </div>
        </div>
      ))}

      {pagination?.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            disabled={page <= 1}
            onClick={() => setPage((prev) => prev - 1)}
          >
            Previous
          </Button>

          <span>
            {page} / {pagination.totalPages}
          </span>

          <Button
            variant="outline"
            disabled={page >= pagination.totalPages}
            onClick={() => setPage((prev) => prev + 1)}
          >
            Next
          </Button>
        </div>
      )}

      {editor && (
        <JobEditorDialog
          job={editor.job}
          open
          onOpenChange={(open) => {
            if (!open) setEditor(null);
          }}
        />
      )}

      <CommonDialog
        open={Boolean(closingJob)}
        onOpenChange={(open) => {
          if (!open && !isClosing) setClosingJob(null);
        }}
        title="Close Job"
        description={`Close "${closingJob?.title || ""}"? New applications will no longer be accepted.`}
        closeDisabled={isClosing}
        footer={
          <>
            <Button
              variant="outline"
              disabled={isClosing}
              onClick={() => setClosingJob(null)}
            >
              Cancel
            </Button>

            <Button
              variant="destructive"
              disabled={isClosing}
              onClick={handleClose}
            >
              {isClosing ? "Closing..." : "Close Job"}
            </Button>
          </>
        }
      >
        {actionError && (
          <p className="text-sm text-destructive">{actionError}</p>
        )}
      </CommonDialog>
    </div>
  );
};

export default ManageJobsPage;
