import { LoaderCircle, Trash2 } from "lucide-react";

import CommonDialog from "@/components/common/CommonDialog";
import { Button } from "@/components/ui/button";

import { useDeleteExperienceMutation } from "@/features/connect/services/professionalProfileApi";

export default function DeleteExperienceDialog({
  open,
  onOpenChange,
  experience,
}) {
  const [deleteExperience, { isLoading, error, reset }] =
    useDeleteExperienceMutation();

  const experienceId = experience?._id ?? experience?.id;

  const handleOpenChange = (nextOpen) => {
    if (isLoading) return;

    reset();
    onOpenChange(nextOpen);
  };

  const handleDelete = async () => {
    if (!experienceId || isLoading) return;

    try {
      await deleteExperience(experienceId).unwrap();

      reset();
      onOpenChange(false);
    } catch {
      // Error handled through RTK Query mutation state
    }
  };

  return (
    <CommonDialog
      open={open}
      onOpenChange={handleOpenChange}
      title="Delete Experience"
      description="Are you sure you want to delete this experience? This action cannot be undone."
      size="sm"
      closeDisabled={isLoading}
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            disabled={isLoading}
            onClick={() => handleOpenChange(false)}
          >
            Cancel
          </Button>

          <Button
            type="button"
            variant="destructive"
            disabled={isLoading || !experienceId}
            onClick={handleDelete}
          >
            {isLoading ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <Trash2 className="size-4" />
            )}

            {isLoading ? "Deleting..." : "Delete Experience"}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="rounded-lg border bg-muted/50 p-4">
          <h3 className="font-semibold">{experience?.designation}</h3>

          <p className="text-sm text-muted-foreground">
            {experience?.companyName}
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600"
          >
            {error?.data?.message ||
              "Unable to delete experience. Please try again."}
          </div>
        )}
      </div>
    </CommonDialog>
  );
}
