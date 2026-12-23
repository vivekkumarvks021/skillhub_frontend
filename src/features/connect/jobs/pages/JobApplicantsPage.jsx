import { useState } from "react";
import { useParams } from "react-router-dom";
import { Download } from "lucide-react";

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
  useDownloadApplicationResumeMutation,
} from "../services/jobApi";

const formatDate = (value) => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString("en-IN", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
};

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

  const [
    downloadApplicationResume,
    { isLoading: isDownloading, error: downloadError, reset: resetDownload },
  ] = useDownloadApplicationResumeMutation();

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

  const handleDownloadResume = () => {
    if (!selectedApplication?.resume || isDownloading) return;

    downloadApplicationResume({
      jobId,
      applicationId: selectedApplication._id,
      fileName: selectedApplication.resume.originalName,
    });
  };

  const handleViewApplication = (application) => {
    resetDownload();
    setSelectedApplication(application);
  };

  const handleCloseApplication = (open) => {
    if (!open && !isDownloading) {
      resetDownload();
      setSelectedApplication(null);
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
                onClick={() => handleViewApplication(application)}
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
          onOpenChange={handleCloseApplication}
          title={selectedApplication.applicant?.name || "Candidate"}
          description={selectedApplication.professionalProfile?.headline}
          closeDisabled={isDownloading}
        >
          <div className="space-y-4">
            <ApplicationStatusBadge status={selectedApplication.status} />

            {/* Skills */}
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

            {/* Experience */}
            <div className="space-y-3">
              <h4 className="font-medium">Experience</h4>

              {selectedApplication.professionalProfile?.experience?.length ? (
                selectedApplication.professionalProfile.experience.map(
                  (experience) => (
                    <div
                      key={experience._id}
                      className="space-y-1 rounded-lg border p-3"
                    >
                      <h5 className="text-sm font-semibold">
                        {experience.designation}
                      </h5>

                      <p className="text-sm">{experience.companyName}</p>

                      <p className="text-xs capitalize text-muted-foreground">
                        {experience.employmentType?.replaceAll("_", " ")}
                      </p>

                      <p className="text-xs text-muted-foreground">
                        {formatDate(experience.startDate)} –{" "}
                        {experience.isCurrentlyWorking
                          ? "Present"
                          : formatDate(experience.endDate)}
                      </p>

                      {experience.location && (
                        <p className="text-xs text-muted-foreground">
                          {experience.location}
                        </p>
                      )}

                      {experience.description && (
                        <p className="whitespace-pre-wrap text-sm">
                          {experience.description}
                        </p>
                      )}
                    </div>
                  ),
                )
              ) : (
                <p className="text-sm text-muted-foreground">
                  No experience added
                </p>
              )}
            </div>

            {/* Education */}
            <div className="space-y-3">
              <h4 className="font-medium">Education</h4>

              {selectedApplication.professionalProfile?.education?.length ? (
                selectedApplication.professionalProfile.education.map(
                  (education) => (
                    <div
                      key={education._id}
                      className="space-y-1 rounded-lg border p-3"
                    >
                      <h5 className="text-sm font-semibold">
                        {education.institution}
                      </h5>

                      <p className="text-sm">
                        {[education.degree, education.fieldOfStudy]
                          .filter(Boolean)
                          .join(", ")}
                      </p>

                      <p className="text-xs text-muted-foreground">
                        {formatDate(education.startDate)} –{" "}
                        {education.isCurrentlyStudying
                          ? "Present"
                          : formatDate(education.endDate)}
                      </p>

                      {education.description && (
                        <p className="whitespace-pre-wrap text-sm">
                          {education.description}
                        </p>
                      )}
                    </div>
                  ),
                )
              ) : (
                <p className="text-sm text-muted-foreground">
                  No education added
                </p>
              )}
            </div>

            {/* Cover Letter */}
            <div>
              <h4 className="mb-2 font-medium">Cover Letter</h4>

              <p className="whitespace-pre-wrap text-sm">
                {selectedApplication.coverLetter || "Not provided"}
              </p>
            </div>

            {/* Resume */}
            <div className="space-y-2">
              <h4 className="font-medium">Resume</h4>

              {selectedApplication.resume ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3">
                  <p className="min-w-0 break-all text-sm font-medium">
                    {selectedApplication.resume.originalName}
                  </p>

                  <Button
                    variant="outline"
                    size="sm"
                    disabled={isDownloading}
                    onClick={handleDownloadResume}
                  >
                    <Download className="size-4" />

                    {isDownloading ? "Downloading..." : "Download Resume"}
                  </Button>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Resume not attached
                </p>
              )}

              {downloadError && (
                <p className="text-sm text-destructive">
                  {downloadError.data?.message || "Unable to download resume"}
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
