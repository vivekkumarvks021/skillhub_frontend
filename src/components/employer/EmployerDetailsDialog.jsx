import { Building2 } from "lucide-react";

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
import EmployerVerificationActions from "@/components/employer/EmployerVerificationActions";

import { EMPLOYER_VERIFICATION_STATUS as STATUS } from "@/features/employer/employerConstants";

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
    companyInformation,
    designation,
    phone,
    verificationStatus,
    rejectionReason,
    reviewedAt,
  } = employer;

  const isPending = verificationStatus === STATUS.PENDING;
  const isRejected = verificationStatus === STATUS.REJECTED;
  const isApproved = verificationStatus === STATUS.APPROVED;

  const companyDetails = isApproved ? company : companyInformation;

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
                {companyDetails?.name || "Unknown Company"}
              </h3>

              <p className="text-sm text-muted-foreground">
                {companyDetails?.industry}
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
            <h3 className="font-semibold">
              {isApproved
                ? "Verified Company Information"
                : "Submitted Company Information"}
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <DetailField label="Company Name" value={companyDetails?.name} />

              <DetailField label="Website" value={companyDetails?.website} />

              <DetailField label="Domain" value={companyDetails?.domain} />

              <DetailField label="Industry" value={companyDetails?.industry} />

              <DetailField
                label="Company Size"
                value={companyDetails?.companySize}
              />

              <DetailField
                label="Headquarters"
                value={companyDetails?.headquarters}
              />

              <DetailField
                label="Founded Year"
                value={companyDetails?.foundedYear}
              />
            </div>

            <DetailField
              label="Company Description"
              value={companyDetails?.description}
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
