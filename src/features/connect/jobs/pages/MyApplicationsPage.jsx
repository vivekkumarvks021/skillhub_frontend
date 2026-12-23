import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import CommonDialog from "@/components/common/CommonDialog";

import ApplicationStatusBadge from "../components/ApplicationStatusBadge";
import ApplicationStatusFilter from "../components/ApplicationStatusFilter";
import JobsPagination from "../components/JobsPagination";

import { WITHDRAWABLE_STATUSES } from "../constants/jobApplication.constants";

import {
  useGetMyApplicationsQuery,
  useWithdrawApplicationMutation,
} from "../services/jobApi";

const MyApplicationsPage = () => {
  const navigate = useNavigate();

  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [actionError, setActionError] = useState("");

  const {
    currentData: data,
    isFetching,
    isError,
  } = useGetMyApplicationsQuery({
    page,
    limit: 10,
    status,
  });

  const [withdrawApplication, { isLoading: isWithdrawing }] =
    useWithdrawApplicationMutation();

  const applications = data?.applications || [];

  const handleWithdraw = async () => {
    if (!selectedApplication) return;

    setActionError("");

    try {
      await withdrawApplication({
        applicationId: selectedApplication._id,
        jobId: selectedApplication.job?._id,
      }).unwrap();

      setSelectedApplication(null);
    } catch (error) {
      setActionError(error?.data?.message || "Unable to withdraw application");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">My Applications</h2>

        <ApplicationStatusFilter
          value={status}
          onChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
        />
      </div>

      {isFetching && !data && <p>Loading applications...</p>}

      {isError && <p>Failed to fetch applications.</p>}

      {!isFetching && !isError && !applications.length && (
        <p>No applications found.</p>
      )}

      {applications.map((application) => {
        const job = application.job;

        const canWithdraw = WITHDRAWABLE_STATUSES.includes(application.status);

        return (
          <div
            key={application._id}
            className="flex flex-col justify-between gap-4 rounded-lg border p-4 md:flex-row md:items-center"
          >
            <div className="space-y-2">
              <h3 className="font-semibold">
                {job?.title || "Job unavailable"}
              </h3>

              <p className="text-sm text-muted-foreground">
                {job?.company?.name} · {job?.location || "Remote"}
              </p>

              <p className="text-xs text-muted-foreground">
                Applied on{" "}
                {new Date(application.appliedAt).toLocaleDateString("en-IN")}
              </p>

              <ApplicationStatusBadge status={application.status} />
            </div>

            <div className="flex flex-wrap gap-2">
              {job?.status === "published" && (
                <Button
                  variant="outline"
                  onClick={() =>
                    navigate(`/dashboard/connect/jobs/browse/${job._id}`)
                  }
                >
                  View Job
                </Button>
              )}

              {canWithdraw && (
                <Button
                  variant="destructive"
                  onClick={() => {
                    setActionError("");
                    setSelectedApplication(application);
                  }}
                >
                  Withdraw
                </Button>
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

      {selectedApplication && (
        <CommonDialog
          open
          onOpenChange={(open) => {
            if (!open && !isWithdrawing) {
              setSelectedApplication(null);
            }
          }}
          title="Withdraw Application"
          description="Are you sure you want to withdraw this application? You cannot apply again for the same job."
          closeDisabled={isWithdrawing}
          footer={
            <>
              <Button
                variant="outline"
                disabled={isWithdrawing}
                onClick={() => setSelectedApplication(null)}
              >
                Cancel
              </Button>

              <Button
                variant="destructive"
                disabled={isWithdrawing}
                onClick={handleWithdraw}
              >
                {isWithdrawing ? "Withdrawing..." : "Withdraw"}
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

export default MyApplicationsPage;
