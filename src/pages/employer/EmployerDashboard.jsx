import {
  Building2,
  Globe,
  MapPin,
  Users,
  LoaderCircle,
  Clock,
  CircleCheck,
  CircleX,
} from "lucide-react";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";

import { Button } from "@/components/ui/button";

import { useGetEmployerProfileQuery } from "@/features/employer/employerApi";
import EmployerVerificationBadge from "@/components/employer/EmployerVerificationBadge";
import { getApiErrorMessage } from "@/utils/getApiErrorMessage";
import PermissionGuard from "@/guards/PermissionGuard";
import { PERMISSIONS } from "@/permissions/permission.constants";

import { EMPLOYER_VERIFICATION_STATUS as STATUS } from "@/features/employer/employerConstants";

function CompanyDetail({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="mt-1 size-4 shrink-0 text-muted-foreground" />

      <div className="min-w-0 space-y-1">
        <p className="text-sm text-muted-foreground">{label}</p>

        <p className="break-words text-sm font-medium">
          {value || "Not provided"}
        </p>
      </div>
    </div>
  );
}

export default function EmployerDashboard() {
  const {
    data: profile,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetEmployerProfileQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });

  if (isLoading) {
    return (
      <div className="flex min-h-48 items-center justify-center gap-2">
        <LoaderCircle className="size-5 animate-spin" />
        <span>Loading employer profile...</span>
      </div>
    );
  }

  if (isError || !profile) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Unable to load profile</CardTitle>

          <CardDescription>
            {getApiErrorMessage(error, "Employer profile is unavailable.")}
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Button variant="outline" onClick={refetch} disabled={isFetching}>
            {isFetching ? "Retrying..." : "Try Again"}
          </Button>
        </CardContent>
      </Card>
    );
  }

  const { company, verification, designation } = profile;

  const status = verification?.status;

  const isPending = status === STATUS.PENDING;
  const isApproved = status === STATUS.APPROVED;
  const isRejected = status === STATUS.REJECTED;

  return (
    <section className="space-y-6">
      {/* Dashboard Heading */}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">Employer Dashboard</h2>

          <p className="text-sm text-muted-foreground">
            Manage your company and recruitment activities.
          </p>
        </div>

        <EmployerVerificationBadge status={status} />
      </div>

      {/* Company Overview */}

      <PermissionGuard permission={PERMISSIONS.COMPANY_VIEW}>
        <Card>
          <CardHeader>
            <div className="flex items-center gap-4">
              <div className="rounded-lg bg-muted p-3">
                <Building2 className="size-7" />
              </div>

              <div>
                <CardTitle>{company?.name || "Unknown Company"}</CardTitle>

                <CardDescription>{designation}</CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="grid gap-5 sm:grid-cols-2">
              <CompanyDetail
                icon={Globe}
                label="Website"
                value={company?.website}
              />

              <CompanyDetail
                icon={Building2}
                label="Industry"
                value={company?.industry}
              />

              <CompanyDetail
                icon={MapPin}
                label="Headquarters"
                value={company?.headquarters}
              />

              <CompanyDetail
                icon={Users}
                label="Company Size"
                value={
                  company?.companySize
                    ? `${company.companySize} employees`
                    : undefined
                }
              />
            </div>

            {company?.description && (
              <div className="space-y-2">
                <p className="text-sm font-medium">Company Description</p>

                <p className="whitespace-pre-wrap break-words text-sm text-muted-foreground">
                  {company.description}
                </p>
              </div>
            )}

            <PermissionGuard permission={PERMISSIONS.COMPANY_UPDATE}>
              <Button variant="outline">Edit Company Profile</Button>
            </PermissionGuard>
          </CardContent>
        </Card>
      </PermissionGuard>

      {/* Account Verification */}

      <PermissionGuard permission={PERMISSIONS.VERIFICATION_VIEW}>
        <Card>
          <CardHeader>
            <CardTitle>Account Verification</CardTitle>

            <CardDescription>
              Track your employer account approval status.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <EmployerVerificationBadge status={status} />

            {/* Pending Verification */}

            {isPending && (
              <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950">
                <Clock className="mt-0.5 size-5 shrink-0 text-amber-600" />

                <div className="space-y-1">
                  <p className="text-sm font-semibold">Verification Pending</p>

                  <p className="text-sm text-muted-foreground">
                    Your account is currently under review. Hiring features will
                    become available after admin approval.
                  </p>
                </div>
              </div>
            )}

            {/* Approved Verification */}

            {isApproved && (
              <div className="flex items-start gap-3 rounded-lg border border-green-200 bg-green-50 p-4 dark:border-green-900 dark:bg-green-950">
                <CircleCheck className="mt-0.5 size-5 shrink-0 text-green-600" />

                <div className="space-y-1">
                  <p className="text-sm font-semibold">Account Verified</p>

                  <p className="text-sm text-muted-foreground">
                    Your employer account has been verified. You can now access
                    hiring features.
                  </p>
                </div>
              </div>
            )}

            {/* Rejected Verification */}

            {isRejected && (
              <div className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/10 p-4">
                <CircleX className="mt-0.5 size-5 shrink-0 text-destructive" />

                <div className="min-w-0 space-y-3">
                  <p className="text-sm font-semibold text-destructive">
                    Verification Rejected
                  </p>

                  <p className="text-sm text-muted-foreground">
                    Your employer verification was rejected. Please review the
                    reason below and update your company information.
                  </p>

                  <div className="space-y-1">
                    <p className="text-sm font-medium">Rejection Reason</p>

                    <p className="whitespace-pre-wrap break-words text-sm text-muted-foreground">
                      {verification?.rejectionReason || "No reason provided"}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Unknown Verification Status */}

            {!isPending && !isApproved && !isRejected && (
              <p className="text-sm text-muted-foreground">
                Verification status is currently unavailable.
              </p>
            )}

            {/* Review Timestamp */}

            {verification?.reviewedAt && (
              <p className="text-xs text-muted-foreground">
                Reviewed on:{" "}
                {new Date(verification.reviewedAt).toLocaleString("en-IN", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </p>
            )}

            {/* Resubmission Action */}

            <PermissionGuard permission={PERMISSIONS.VERIFICATION_RESUBMIT}>
              <Button>Resubmit Verification</Button>
            </PermissionGuard>
          </CardContent>
        </Card>
      </PermissionGuard>

      {/* Recruitment Management */}

      <PermissionGuard permission={PERMISSIONS.JOB_CREATE}>
        <Card>
          <CardHeader>
            <CardTitle>Recruitment Management</CardTitle>

            <CardDescription>Post jobs and hire developers.</CardDescription>
          </CardHeader>

          <CardContent>
            <Button>Create New Job</Button>
          </CardContent>
        </Card>
      </PermissionGuard>
    </section>
  );
}
