import { useId, useRef, useState } from "react";

import { CircleAlert, Info, LoaderCircle } from "lucide-react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";

import CommonDialog from "@/components/common/CommonDialog";
import EmployerForm from "@/components/employer/EmployerForm";

import { getEmployerProfileFormValues } from "@/features/employer/employerUtils";
import { employerUpdateSchema } from "@/validators/employer.validator";

import { useUpdateEmployerProfileMutation } from "@/features/employer/employerApi";

import { getDirtyValues } from "@/utils/getDirtyValues";
import { getApiErrorMessage } from "@/utils/getApiErrorMessage";

import { EMPLOYER_VERIFICATION_STATUS as STATUS } from "@/features/employer/employerConstants";

export default function EditEmployerProfileDialog({
  profile,
  open,
  onOpenChange,
  onSuccess,
}) {
  const formId = useId();
  const submissionLock = useRef(false);

  const [submitError, setSubmitError] = useState("");

  const { verification } = profile;

  const isRejected = verification?.status === STATUS.REJECTED;

  // React Hook Form
  const methods = useForm({
    resolver: zodResolver(employerUpdateSchema),
    defaultValues: getEmployerProfileFormValues(profile),
    mode: "onTouched",
    reValidateMode: "onChange",
  });

  const {
    handleSubmit,
    reset,
    formState: { isDirty, dirtyFields, isSubmitting },
  } = methods;

  // RTK Query Mutation
  const [updateEmployerProfile, { isLoading: isUpdating }] =
    useUpdateEmployerProfileMutation();

  const isBusy = isUpdating || isSubmitting;

  // Close Dialog
  const handleClose = () => {
    if (isBusy || submissionLock.current) {
      return;
    }

    reset();
    setSubmitError("");
    onOpenChange(false);
  };

  const handleOpenChange = (nextOpen) => {
    if (!nextOpen) {
      handleClose();
      return;
    }

    onOpenChange(nextOpen);
  };

  // Submit Form
  const onSubmit = async (formData) => {
    if (submissionLock.current || !isDirty) {
      return;
    }

    setSubmitError("");

    // Extract only modified fields
    const changedValues = getDirtyValues(dirtyFields, formData);

    const { company = {}, ...personalDetails } = changedValues;

    const payload = { ...personalDetails };

    // Company information can only be edited by rejected employers
    if (isRejected && Object.keys(company).length > 0) {
      payload.companyInformation = company;
    }

    if (!Object.keys(payload).length) {
      return;
    }

    submissionLock.current = true;

    try {
      const response = await updateEmployerProfile(payload).unwrap();

      reset(formData);

      onOpenChange(false);

      const { requiresReverification } = response?.data ?? {};

      onSuccess?.(
        requiresReverification
          ? "Profile updated successfully and submitted for verification."
          : "Employer details updated successfully.",
      );
    } catch (error) {
      setSubmitError(
        getApiErrorMessage(error, "Unable to update employer details."),
      );
    } finally {
      submissionLock.current = false;
    }
  };

  return (
    <CommonDialog
      open={open}
      onOpenChange={handleOpenChange}
      title="Edit Employer Profile"
      description="Update your personal and company information."
      size="lg"
      closeDisabled={isBusy}
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={isBusy}
          >
            Cancel
          </Button>

          <Button type="submit" form={formId} disabled={!isDirty || isBusy}>
            {isBusy && <LoaderCircle className="mr-2 size-4 animate-spin" />}

            {isBusy ? "Saving..." : "Save Changes"}
          </Button>
        </>
      }
    >
      <FormProvider {...methods}>
        <form
          id={formId}
          className="space-y-6"
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          aria-busy={isBusy}
        >
          {/* Rejection Reason */}

          {isRejected && verification?.rejectionReason && (
            <div className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/10 p-4">
              <CircleAlert className="mt-0.5 size-5 shrink-0 text-destructive" />

              <div className="min-w-0 space-y-1">
                <p className="text-sm font-semibold text-destructive">
                  Rejection Reason
                </p>

                <p className="whitespace-pre-wrap break-words text-sm">
                  {verification.rejectionReason}
                </p>
              </div>
            </div>
          )}

          {/* Reusable Employer Form */}

          <EmployerForm
            mode="edit"
            disabled={isBusy}
            canEditCompanyInformation={isRejected}
          />

          {/* Verification Information */}

          <div className="flex items-start gap-3 rounded-lg border bg-muted/50 p-4">
            <Info className="mt-0.5 size-5 shrink-0 text-muted-foreground" />

            <p className="text-sm text-muted-foreground">
              {isRejected
                ? "Updating your details will automatically submit your profile for verification."
                : "Updating your personal details will not affect your current verification status. Company information is read-only."}
            </p>
          </div>

          {/* Unsaved Changes */}

          {isDirty && !isBusy && (
            <p role="status" className="text-xs text-amber-600">
              You have unsaved changes.
            </p>
          )}

          {/* API Error */}

          {submitError && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/10 p-4"
            >
              <CircleAlert className="mt-0.5 size-5 shrink-0 text-destructive" />

              <div className="space-y-1">
                <p className="text-sm font-semibold text-destructive">
                  Update failed
                </p>

                <p className="text-sm text-destructive">{submitError}</p>
              </div>
            </div>
          )}
        </form>
      </FormProvider>
    </CommonDialog>
  );
}
