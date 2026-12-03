import { Building2, Globe, MapPin, Users, LoaderCircle } from "lucide-react";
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

  return (
    <section className="space-y-6">
      {/* Dashboard Heading */}

      <div>
        <h2 className="text-xl font-semibold">Employer Dashboard</h2>

        <EmployerVerificationBadge status={verification?.status} />
      </div>

      {/* Company Overview */}

      <PermissionGuard permission={PERMISSIONS.COMPANY_VIEW}>
        <Card>
          <CardHeader>
            <CardTitle>{company?.name}</CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            {/* Existing company details */}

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
          </CardHeader>

          <CardContent className="space-y-4">
            <EmployerVerificationBadge status={verification?.status} />

            {/* Existing verification messages */}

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
