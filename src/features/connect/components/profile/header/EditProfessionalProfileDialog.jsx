import { useId, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import CommonDialog from "@/components/common/CommonDialog";
import ProfileFormField from "@/features/connect/components/ProfileFormField";

import { editProfessionalProfileSchema } from "@/features/connect/validators/professionalProfile.schema";

import { useUpdateProfessionalProfileMutation } from "@/features/connect/services/professionalProfileApi";

const basicFields = [
  {
    name: "headline",
    label: "Professional Headline",
    required: true,
    placeholder: "Enter your professional headline",
  },
  {
    name: "location",
    label: "Location",
    required: true,
    placeholder: "Enter your location",
  },
  {
    name: "profileImageUrl",
    label: "Profile Image URL",
    placeholder: "https://...",
  },
  {
    name: "coverImageUrl",
    label: "Cover Image URL",
    placeholder: "https://...",
  },
];

// Prepare form values from existing profile
const getDefaultValues = (profile) => ({
  headline: profile?.headline ?? "",
  location: profile?.location ?? "",
  profileImageUrl: profile?.profileImageUrl ?? "",
  coverImageUrl: profile?.coverImageUrl ?? "",

  openToWork: profile?.openToWork ?? false,
  isPublic: profile?.isPublic ?? true,
});

export default function EditProfessionalProfileDialog({ profile }) {
  const [open, setOpen] = useState(false);

  const formId = useId();

  const isDeveloper = profile?.user?.role === "developer";

  const [updateProfessionalProfile, { isLoading }] =
    useUpdateProfessionalProfileMutation();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    formState: { errors, isDirty, isSubmitting },
  } = useForm({
    resolver: zodResolver(editProfessionalProfileSchema),
    defaultValues: getDefaultValues(profile),
  });

  const isSaving = isLoading || isSubmitting;

  // Open and initialize form with latest profile data
  const handleOpen = () => {
    reset(getDefaultValues(profile));
    setOpen(true);
  };

  // Prevent closing while saving
  const handleOpenChange = (nextOpen) => {
    if (isSaving) return;

    if (nextOpen) {
      handleOpen();
    } else {
      setOpen(false);
    }
  };

  // Update professional profile
  const onSubmit = async (data) => {
    clearErrors("root.server");

    try {
      const { openToWork, ...profileData } = data;

      const payload = {
        ...profileData,

        // Open to work is applicable only to developers
        ...(isDeveloper && { openToWork }),
      };

      await updateProfessionalProfile(payload).unwrap();

      reset(data);
      setOpen(false);
    } catch (error) {
      setError("root.server", {
        type: "server",
        message:
          error?.data?.message || "Unable to update professional profile.",
      });
    }
  };

  return (
    <>
      {/* Edit Profile Trigger */}
      <Button type="button" variant="outline" onClick={handleOpen}>
        <Pencil className="size-4" />
        Edit Profile
      </Button>

      {/* Reusable Common Dialog */}
      <CommonDialog
        open={open}
        onOpenChange={handleOpenChange}
        title="Edit Professional Profile"
        description="Update your professional information."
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
          className="min-w-0 space-y-5"
          noValidate
        >
          <fieldset disabled={isSaving} className="min-w-0 space-y-5">
            {/* Basic Information */}
            <section className="space-y-4">
              <h3 className="text-sm font-semibold">Basic Information</h3>

              {basicFields.map(({ name, label, required, placeholder }) => (
                <ProfileFormField
                  key={name}
                  name={name}
                  label={label}
                  required={required}
                  error={errors[name]}
                >
                  <Input
                    id={name}
                    placeholder={placeholder}
                    {...register(name)}
                    aria-invalid={!!errors[name]}
                  />
                </ProfileFormField>
              ))}
            </section>

            {/* Profile Settings */}
            <section className="space-y-4 border-t pt-5">
              <h3 className="text-sm font-semibold">Profile Settings</h3>

              {isDeveloper && (
                <label className="flex cursor-pointer items-start gap-3 rounded-lg border p-3">
                  <input
                    type="checkbox"
                    className="mt-1 size-4 accent-indigo-600"
                    {...register("openToWork")}
                  />

                  <div>
                    <p className="text-sm font-medium">Open to work</p>

                    <p className="text-xs text-muted-foreground">
                      Let employers know that you are looking for job
                      opportunities.
                    </p>
                  </div>
                </label>
              )}

              <label className="flex cursor-pointer items-start gap-3 rounded-lg border p-3">
                <input
                  type="checkbox"
                  className="mt-1 size-4 accent-indigo-600"
                  {...register("isPublic")}
                />

                <div>
                  <p className="text-sm font-medium">Public Profile</p>

                  <p className="text-xs text-muted-foreground">
                    Allow other SkillHub users to view your professional
                    profile.
                  </p>
                </div>
              </label>
            </section>
          </fieldset>

          {/* Backend Error */}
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
    </>
  );
}
