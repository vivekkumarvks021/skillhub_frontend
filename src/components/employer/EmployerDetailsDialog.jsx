import { Building2, CheckCircle2, XCircle } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

import EmployerVerificationBadge from "@/components/employer/EmployerVerificationBadge";

import PermissionGuard from "@/guards/PermissionGuard";

import { PERMISSIONS as P } from "@/permissions/permission.constants";

import { EMPLOYER_VERIFICATION_STATUS as STATUS } from "@/features/employer/employerConstants";
import EmployerVerificationActions from "@/components/employer/EmployerVerificationActions";

function DetailField({ label, value }) {
  return (
    <div className="space-y-1">
      <p className="text-sm text-muted-foreground">{label}</p>

      <p className="break-words text-sm font-medium">
        {value ?? "Not provided"}
      </p>
    </div>
  );
}

export default function EmployerDetailsDialog({
  employer,
  open,
  onOpenChange,
  onSuccess,
}) {
  if (!employer) return null;

  const {
    user,
    company,
    designation,
    phone,
    verificationStatus,
    rejectionReason,
    reviewedAt,
  } = employer;

  const isPending = verificationStatus === STATUS.PENDING;

  const isRejected = verificationStatus === STATUS.REJECTED;

  const isApproved = verificationStatus === STATUS.APPROVED;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Employer Details</DialogTitle>

          <DialogDescription>
            Review employer information and verification status.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Company Overview */}

          <div className="flex items-center gap-4">
            <div className="rounded-lg bg-muted p-3">
              <Building2 className="size-8" />
            </div>

            <div className="space-y-2">
              <h3 className="text-lg font-semibold">
                {company?.name || "Unknown Company"}
              </h3>

              <p className="text-sm text-muted-foreground">
                {company?.industry}
              </p>

              <EmployerVerificationBadge status={verificationStatus} />
            </div>
          </div>

          <Separator />

          {/* Personal Information */}

          <section className="space-y-4">
            <h3 className="font-semibold">Personal Information</h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <DetailField label="Full Name" value={user?.name} />

              <DetailField label="Email" value={user?.email} />

              <DetailField label="Designation" value={designation} />

              <DetailField label="Phone" value={phone} />
            </div>
          </section>

          <Separator />

          {/* Company Information */}

          <section className="space-y-4">
            <h3 className="font-semibold">Company Information</h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <DetailField label="Company Name" value={company?.name} />

              <DetailField label="Website" value={company?.website} />

              <DetailField label="Industry" value={company?.industry} />

              <DetailField label="Company Size" value={company?.companySize} />

              <DetailField label="Headquarters" value={company?.headquarters} />

              <DetailField label="Founded Year" value={company?.foundedYear} />
            </div>

            <DetailField
              label="Company Description"
              value={company?.description}
            />
          </section>

          <Separator />

          {/* Verification Information */}

          <section className="space-y-3">
            <h3 className="font-semibold">Verification Details</h3>

            <EmployerVerificationBadge status={verificationStatus} />

            {isPending && (
              <p className="text-sm text-muted-foreground">
                This employer is awaiting admin verification.
              </p>
            )}

            {isApproved && (
              <p className="text-sm text-green-600">
                This employer has been successfully verified.
              </p>
            )}

            {isRejected && (
              <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3">
                <p className="text-sm font-medium text-destructive">
                  Rejection Reason
                </p>

                <p className="mt-1 text-sm">
                  {rejectionReason || "No reason provided"}
                </p>
              </div>
            )}

            {reviewedAt && (
              <DetailField
                label="Reviewed At"
                value={new Date(reviewedAt).toLocaleString("en-IN")}
              />
            )}
          </section>
        </div>

        {/* Dialog Actions */}

        {isPending && (
          <EmployerVerificationActions
            key={employer.id}
            employer={employer}
            onSuccess={onSuccess}
          />
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
