import { useId } from "react";
import { CircleAlert, Info } from "lucide-react";
import { FormProvider, useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";

import CommonDialog from "@/components/common/CommonDialog";
import EmployerForm from "@/components/employer/EmployerForm";

import { getEmployerProfileFormValues } from "@/features/employer/employerUtils";

export default function EditEmployerProfileDialog({
  profile,
  open,
  onOpenChange,
}) {
  const formId = useId();

  const methods = useForm({
    defaultValues: getEmployerProfileFormValues(profile),
  });

  const {
    handleSubmit,
    reset,
    formState: { isDirty },
  } = methods;

  const handleClose = () => {
    reset();
    onOpenChange(false);
  };

  const handleOpenChange = (nextOpen) => {
    if (!nextOpen) {
      handleClose();
      return;
    }

    onOpenChange(nextOpen);
  };

  const onSubmit = () => {
    // Profile update API integration pending.
  };

  return (
    <CommonDialog
      open={open}
      onOpenChange={handleOpenChange}
      title="Edit Company Profile"
      description="Update your information before resubmitting verification."
      size="lg"
      footer={
        <>
          <Button type="button" variant="outline" onClick={handleClose}>
            Cancel
          </Button>

          <Button type="submit" form={formId} disabled>
            Save Changes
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
        >
          {/* Rejection Reason */}

          {profile?.verification?.rejectionReason && (
            <div className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/10 p-4">
              <CircleAlert className="mt-0.5 size-5 shrink-0 text-destructive" />

              <div className="min-w-0 space-y-1">
                <p className="text-sm font-semibold text-destructive">
                  Rejection Reason
                </p>

                <p className="whitespace-pre-wrap break-words text-sm">
                  {profile.verification.rejectionReason}
                </p>
              </div>
            </div>
          )}

          {/* Reusable Employer Form */}

          <EmployerForm mode="edit" />

          {/* Verification Information */}

          <div className="flex items-start gap-3 rounded-lg border bg-muted/50 p-4">
            <Info className="mt-0.5 size-5 shrink-0 text-muted-foreground" />

            <p className="text-sm text-muted-foreground">
              Saving your profile will not automatically resubmit it for
              verification. You will need to resubmit your application
              separately.
            </p>
          </div>

          {isDirty && (
            <p role="status" className="text-xs text-amber-600">
              You have unsaved changes.
            </p>
          )}
        </form>
      </FormProvider>
    </CommonDialog>
  );
}
