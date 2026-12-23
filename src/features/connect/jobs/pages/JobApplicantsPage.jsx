import { useState } from "react";
import { useParams } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import CommonDialog from "@/components/common/CommonDialog";

import ApplicationStatusBadge from "../components/ApplicationStatusBadge";
import ApplicationStatusFilter from "../components/ApplicationStatusFilter";
import JobsPagination from "../components/JobsPagination";

import { APPLICATION_STATUS_TRANSITIONS } from "../constants/jobApplication.constants";

import {
  useGetJobApplicantsQuery,
  useUpdateApplicationStatusMutation,
} from "../services/jobApi";

const JobApplicantsPage = () => {
  const { jobId } = useParams();

  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [pendingUpdate, setPendingUpdate] = useState(null);
  const [actionError, setActionError] = useState("");

  const {
    currentData: data,
    isFetching,
    isError,
  } = useGetJobApplicantsQuery({
    jobId,
    page,
    limit: 10,
    status,
  });

  const [updateApplicationStatus, { isLoading: isUpdating }] =
    useUpdateApplicationStatusMutation();

  const applications = data?.applications || [];

  const handleUpdateStatus = async () => {
    if (!pendingUpdate) return;

    setActionError("");

    try {
      await updateApplicationStatus({
        jobId,
        applicationId: pendingUpdate.applicationId,
        status: pendingUpdate.status,
      }).unwrap();

      setPendingUpdate(null);
    } catch (error) {
      setActionError(error?.data?.message || "Unable to update application");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Job Applicants</h2>

        <ApplicationStatusFilter
          value={status}
          onChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
        />
      </div>

      <p className="text-sm text-muted-foreground">
        {data?.pagination?.total ?? 0} applicants found
      </p>

      {isFetching && !data && <p>Loading applicants...</p>}

      {isError && <p>Failed to fetch applicants.</p>}

      {!isFetching && !isError && !applications.length && (
        <p>No applicants found.</p>
      )}

      {applications.map((application) => {
        const allowedStatuses =
          APPLICATION_STATUS_TRANSITIONS[application.status] || [];

        return (
          <div
            key={application._id}
            className="flex flex-col justify-between gap-4 rounded-lg border p-4 md:flex-row md:items-center"
          >
            <div className="space-y-2">
              <h3 className="font-semibold">
                {application.applicant?.name || "Candidate"}
              </h3>

              <p className="text-sm text-muted-foreground">
                {application.professionalProfile?.headline}
              </p>

              <p className="text-xs text-muted-foreground">
                Applied on{" "}
                {new Date(application.appliedAt).toLocaleDateString("en-IN")}
              </p>

              <ApplicationStatusBadge status={application.status} />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                onClick={() => setSelectedApplication(application)}
              >
                View Application
              </Button>

              {!!allowedStatuses.length && (
                <select
                  aria-label="Update application status"
                  className="h-9 rounded-md border bg-background px-3 text-sm capitalize"
                  value=""
                  disabled={isUpdating}
                  onChange={(event) => {
                    if (!event.target.value) return;

                    setActionError("");

                    setPendingUpdate({
                      applicationId: application._id,
                      status: event.target.value,
                    });
                  }}
                >
                  <option value="">Update Status</option>

                  {allowedStatuses.map((value) => (
                    <option key={value} value={value}>
                      {value.replaceAll("_", " ")}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>
        );
      })}

      <JobsPagination
        page={page}
        totalPages={data?.pagination?.totalPages}
        onPageChange={setPage}
      />

      {/* View Application Dialog */}
      {selectedApplication && (
        <CommonDialog
          open
          onOpenChange={(open) => {
            if (!open) setSelectedApplication(null);
          }}
          title={selectedApplication.applicant?.name || "Candidate"}
          description={selectedApplication.professionalProfile?.headline}
        >
          <div className="space-y-4">
            <ApplicationStatusBadge status={selectedApplication.status} />

            <div>
              <h4 className="mb-2 font-medium">Skills</h4>

              <div className="flex flex-wrap gap-2">
                {selectedApplication.professionalProfile?.skills
                  ?.map((skill) =>
                    typeof skill === "string" ? skill : skill?.name,
                  )
                  .filter(Boolean)
                  .map((skill) => (
                    <Badge key={skill} variant="secondary">
                      {skill}
                    </Badge>
                  ))}
              </div>
            </div>

            <div>
              <h4 className="mb-2 font-medium">Cover Letter</h4>

              <p className="whitespace-pre-wrap text-sm">
                {selectedApplication.coverLetter || "Not provided"}
              </p>
            </div>

            <div>
              <h4 className="mb-2 font-medium">Resume</h4>

              {selectedApplication.resumeUrl?.startsWith("https://") ? (
                <a
                  href={selectedApplication.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-primary underline"
                >
                  View Resume
                </a>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Resume not attached
                </p>
              )}
            </div>
          </div>
        </CommonDialog>
      )}

      {/* Status Update Confirmation */}
      {pendingUpdate && (
        <CommonDialog
          open
          onOpenChange={(open) => {
            if (!open && !isUpdating) setPendingUpdate(null);
          }}
          title="Update Application Status"
          description={`Change application status to ${pendingUpdate.status.replaceAll("_", " ")}?`}
          closeDisabled={isUpdating}
          footer={
            <>
              <Button
                variant="outline"
                disabled={isUpdating}
                onClick={() => setPendingUpdate(null)}
              >
                Cancel
              </Button>

              <Button disabled={isUpdating} onClick={handleUpdateStatus}>
                {isUpdating ? "Updating..." : "Confirm"}
              </Button>
            </>
          }
        >
          {actionError && (
            <p className="text-sm text-destructive">{actionError}</p>
          )}
        </CommonDialog>
      )}
    </div>
  );
};

export default JobApplicantsPage;
