import { LoaderCircle, Trash2 } from "lucide-react";

import CommonDialog from "@/components/common/CommonDialog";
import { Button } from "@/components/ui/button";

import { useDeleteEducationMutation } from "@/features/connect/services/professionalProfileApi";

export default function DeleteEducationDialog({
  open,
  onOpenChange,
  education,
}) {
  const [deleteEducation, { isLoading, error }] = useDeleteEducationMutation();

  const educationId = education?._id ?? education?.id;

  const handleOpenChange = (nextOpen) => {
    if (!isLoading) {
      onOpenChange(nextOpen);
    }
  };

  const handleDelete = async () => {
    if (!educationId || isLoading) return;

    try {
      await deleteEducation(educationId).unwrap();

      onOpenChange(false);
    } catch {
      // Error handled through RTK Query mutation state
    }
  };

  return (
    <CommonDialog
      open={open}
      onOpenChange={handleOpenChange}
      title="Delete Education"
      description="Are you sure you want to delete this education record? This action cannot be undone."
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
            disabled={isLoading || !educationId}
            onClick={handleDelete}
          >
            {isLoading ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <Trash2 className="size-4" />
            )}

            {isLoading ? "Deleting..." : "Delete Education"}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="rounded-lg border bg-muted/50 p-4">
          <h3 className="font-semibold">{education?.institution}</h3>

          <p className="text-sm text-muted-foreground">{education?.degree}</p>

          {education?.fieldOfStudy && (
            <p className="text-xs text-muted-foreground">
              {education.fieldOfStudy}
            </p>
          )}
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600"
          >
            {error?.data?.message || "Unable to delete education details."}
          </div>
        )}
      </div>
    </CommonDialog>
  );
}
