import { useId } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle } from "lucide-react";

import CommonDialog from "@/components/common/CommonDialog";
import ProfileFormField from "@/features/connect/components/ProfileFormField";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { editSocialLinksSchema } from "@/features/connect/validators/professionalProfile.schema";

import { useUpdateProfessionalProfileMutation } from "@/features/connect/services/professionalProfileApi";

const socialFields = [
  {
    name: "linkedin",
    label: "LinkedIn",
    placeholder: "https://linkedin.com/in/your-profile",
  },
  {
    name: "github",
    label: "GitHub",
    placeholder: "https://github.com/your-username",
  },
  {
    name: "portfolio",
    label: "Portfolio",
    placeholder: "https://your-portfolio.com",
  },
];

export default function EditSocialLinksDialog({
  open,
  onOpenChange,
  socialLinks = {},
}) {
  const formId = useId();

  const [updateProfessionalProfile, { isLoading }] =
    useUpdateProfessionalProfileMutation();

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isDirty, isSubmitting },
  } = useForm({
    resolver: zodResolver(editSocialLinksSchema),

    defaultValues: {
      socialLinks: {
        linkedin: socialLinks?.linkedin ?? "",
        github: socialLinks?.github ?? "",
        portfolio: socialLinks?.portfolio ?? "",
      },
    },
  });

  const isSaving = isLoading || isSubmitting;

  const handleOpenChange = (nextOpen) => {
    if (!isSaving) {
      onOpenChange(nextOpen);
    }
  };

  const onSubmit = async (data) => {
    clearErrors("root.server");

    try {
      await updateProfessionalProfile(data).unwrap();

      onOpenChange(false);
    } catch (error) {
      setError("root.server", {
        type: "server",
        message: error?.data?.message || "Unable to update social links.",
      });
    }
  };

  return (
    <CommonDialog
      open={open}
      onOpenChange={handleOpenChange}
      title="Edit Social Links"
      description="Manage your professional social links."
      size="md"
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
        <fieldset disabled={isSaving} className="min-w-0 space-y-4">
          {socialFields.map(({ name, label, placeholder }) => {
            const fieldName = `socialLinks.${name}`;
            const fieldError = errors.socialLinks?.[name];

            return (
              <ProfileFormField
                key={name}
                name={fieldName}
                label={label}
                error={fieldError}
              >
                <Input
                  id={fieldName}
                  type="url"
                  placeholder={placeholder}
                  {...register(fieldName)}
                  aria-invalid={!!fieldError}
                />
              </ProfileFormField>
            );
          })}
        </fieldset>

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
