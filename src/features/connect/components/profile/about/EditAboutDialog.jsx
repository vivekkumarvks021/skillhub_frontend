import { useId } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle } from "lucide-react";

import CommonDialog from "@/components/common/CommonDialog";
import ProfileFormField from "@/features/connect/components/ProfileFormField";
import { Button } from "@/components/ui/button";

import { editAboutSchema } from "@/features/connect/validators/professionalProfile.schema";

import { useUpdateProfessionalProfileMutation } from "@/features/connect/services/professionalProfileApi";

export default function EditAboutDialog({ open, onOpenChange, about = "" }) {
  const formId = useId();

  const [updateProfessionalProfile, { isLoading }] =
    useUpdateProfessionalProfileMutation();

  const {
    register,
    handleSubmit,
    watch,
    setError,
    clearErrors,
    formState: { errors, isDirty, isSubmitting },
  } = useForm({
    resolver: zodResolver(editAboutSchema),
    defaultValues: {
      about: about ?? "",
    },
  });

  const aboutValue = watch("about");

  const isSaving = isLoading || isSubmitting;

  const handleOpenChange = (nextOpen) => {
    if (!isSaving) {
      onOpenChange(nextOpen);
    }
  };

  const onSubmit = async (data) => {
    clearErrors("root.server");

    try {
      await updateProfessionalProfile({
        about: data.about,
      }).unwrap();

      onOpenChange(false);
    } catch (error) {
      setError("root.server", {
        type: "server",
        message: error?.data?.message || "Unable to update about information.",
      });
    }
  };

  return (
    <CommonDialog
      open={open}
      onOpenChange={handleOpenChange}
      title="Edit About"
      description="Tell other professionals about yourself."
      size="lg"
      closeDisabled={isSaving}
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            disabled={isSaving}
            onClick={() => handleOpenChange(false)}
          >
            Cancel
          </Button>

          <Button type="submit" form={formId} disabled={isSaving || !isDirty}>
            {isSaving && <LoaderCircle className="size-4 animate-spin" />}

            {isSaving ? "Saving..." : "Save Changes"}
          </Button>
        </>
      }
    >
      <form
        id={formId}
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-4"
        noValidate
      >
        <ProfileFormField name="about" label="About" error={errors.about}>
          <textarea
            id="about"
            rows={8}
            maxLength={2600}
            disabled={isSaving}
            placeholder="Describe your professional experience, skills and career goals..."
            className="w-full resize-y rounded-md border bg-transparent p-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            {...register("about")}
            aria-invalid={!!errors.about}
          />

          <p className="mt-1 text-right text-xs text-muted-foreground">
            {aboutValue.length}/2600 characters
          </p>
        </ProfileFormField>

        {errors.root?.server && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600"
          >
            {errors.root.server.message}
          </div>
        )}
      </form>
    </CommonDialog>
  );
}
