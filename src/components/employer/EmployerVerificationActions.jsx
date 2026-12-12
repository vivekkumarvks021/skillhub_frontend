import { useState, useRef } from "react";
import { CheckCircle2, XCircle, LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import PermissionGuard from "@/guards/PermissionGuard";

import { usePermission } from "@/hooks/usePermission";

import { PERMISSIONS as P } from "@/permissions/permission.constants";

import { EMPLOYER_VERIFICATION_STATUS as STATUS } from "@/features/employer/employerConstants";

import { useUpdateEmployerVerificationMutation } from "@/features/admin/adminEmployerApi";

import { getApiErrorMessage } from "@/utils/getApiErrorMessage";

export default function EmployerVerificationActions({ employer, onSuccess }) {
  const [decision, setDecision] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [validationError, setValidationError] = useState("");
  const [apiError, setApiError] = useState("");
  const [hasConflict, setHasConflict] = useState(false);

  const submissionLock = useRef(false);
  const reviewedUpdatedAt = useRef(null);

  const { can } = usePermission();

  const [updateEmployerVerification, { isLoading }] =
    useUpdateEmployerVerificationMutation();

  const isRejecting = decision === STATUS.REJECTED;

  const resetDecision = () => {
    setDecision(null);
    setRejectionReason("");
    setValidationError("");
    setApiError("");
    setHasConflict(false);
    reviewedUpdatedAt.current = null;
  };

  const handleDecision = (status) => {
    resetDecision();

    reviewedUpdatedAt.current = employer.updatedAt;

    setDecision(status);
  };

  const handleConfirm = async () => {
    if (submissionLock.current || isLoading || hasConflict || !decision) {
      return;
    }

    const requiredPermission = isRejecting
      ? P.VERIFICATION_REJECT
      : P.VERIFICATION_APPROVE;

    if (!can(requiredPermission)) {
      setApiError("You do not have permission to perform this action.");
      return;
    }

    if (employer.verificationStatus !== STATUS.PENDING) {
      setApiError("Only pending employers can be reviewed.");
      return;
    }

    if (!employer.id || !reviewedUpdatedAt.current) {
      setApiError("Employer verification data is incomplete.");
      return;
    }

    if (employer.updatedAt !== reviewedUpdatedAt.current) {
      setHasConflict(true);
      setApiError("Employer details have changed. Review them again.");
      return;
    }

    const reason = rejectionReason.trim();

    if (isRejecting && !reason) {
      setValidationError("Rejection reason is required.");
      return;
    }

    if (isRejecting && reason.length > 500) {
      setValidationError("Rejection reason cannot exceed 500 characters.");
      return;
    }

    setApiError("");
    setValidationError("");

    const payload = {
      employerId: employer.id,
      status: decision,
      expectedUpdatedAt: reviewedUpdatedAt.current,

      ...(isRejecting && {
        rejectionReason: reason,
      }),
    };

    submissionLock.current = true;

    try {
      await updateEmployerVerification(payload).unwrap();
    } catch (error) {
      if (error.status === 409) {
        setHasConflict(true);
      }

      setApiError(
        getApiErrorMessage(error, "Unable to update employer verification."),
      );

      return;
    } finally {
      submissionLock.current = false;
    }

    resetDecision();
    onSuccess?.();
  };

  if (employer.verificationStatus !== STATUS.PENDING) {
    return null;
  }

  return (
    <section className="space-y-4 rounded-lg border p-4">
      <h3 className="font-semibold">Verification Actions</h3>

      {!decision && (
        <div className="flex flex-wrap gap-3">
          <PermissionGuard permission={P.VERIFICATION_REJECT}>
            <Button
              type="button"
              variant="destructive"
              onClick={() => handleDecision(STATUS.REJECTED)}
            >
              <XCircle className="size-4" />
              Reject
            </Button>
          </PermissionGuard>

          <PermissionGuard permission={P.VERIFICATION_APPROVE}>
            <Button
              type="button"
              onClick={() => handleDecision(STATUS.APPROVED)}
            >
              <CheckCircle2 className="size-4" />
              Approve
            </Button>
          </PermissionGuard>
        </div>
      )}

      {decision && (
        <div className="space-y-4">
          <div className="rounded-md bg-muted p-3">
            <p className="text-sm font-medium">
              {isRejecting
                ? "Reject Employer Verification?"
                : "Approve Employer Verification?"}
            </p>

            <p className="mt-1 text-sm text-muted-foreground">
              {isRejecting
                ? "The employer must correct their profile information before verification."
                : "The employer will be linked to a verified company and gain access to hiring features."}
            </p>
          </div>

          {isRejecting && (
            <div className="space-y-2">
              <Label htmlFor="rejectionReason">
                Rejection Reason
                <span className="text-destructive">*</span>
              </Label>

              <Textarea
                id="rejectionReason"
                value={rejectionReason}
                onChange={(event) => {
                  setRejectionReason(event.target.value);
                  setValidationError("");
                }}
                placeholder="Explain why the employer verification is being rejected..."
                rows={4}
                maxLength={500}
                disabled={isLoading}
                aria-invalid={Boolean(validationError)}
              />

              <div className="flex justify-between gap-2">
                <p
                  role={validationError ? "alert" : undefined}
                  className="text-xs text-destructive"
                >
                  {validationError}
                </p>

                <span className="text-xs text-muted-foreground">
                  {rejectionReason.length}/500
                </span>
              </div>
            </div>
          )}

          {apiError && (
            <div
              role="alert"
              className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
            >
              {apiError}
            </div>
          )}

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={resetDecision}
              disabled={isLoading}
            >
              {hasConflict ? "Review Again" : "Cancel"}
            </Button>

            <PermissionGuard
              permission={
                isRejecting ? P.VERIFICATION_REJECT : P.VERIFICATION_APPROVE
              }
            >
              <Button
                type="button"
                variant={isRejecting ? "destructive" : "default"}
                onClick={handleConfirm}
                disabled={isLoading || hasConflict}
              >
                {isLoading && <LoaderCircle className="size-4 animate-spin" />}

                {isLoading
                  ? "Processing..."
                  : isRejecting
                    ? "Confirm Rejection"
                    : "Confirm Approval"}
              </Button>
            </PermissionGuard>
          </div>
        </div>
      )}
    </section>
  );
}
