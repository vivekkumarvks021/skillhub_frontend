import { useEffect, useId } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle } from "lucide-react";

import CommonDialog from "@/components/common/CommonDialog";
import ProfileFormField from "@/features/connect/components/ProfileFormField";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import {
  experienceSchema,
  EXPERIENCE_EMPLOYMENT_TYPES,
} from "@/features/connect/validators/professionalProfile.schema";

import {
  useAddExperienceMutation,
  useUpdateExperienceMutation,
} from "@/features/connect/services/professionalProfileApi";

const formatInputDate = (value) => {
  if (!value) return "";

  return value.slice(0, 10);
};

const getDefaultValues = (experience) => ({
  designation: experience?.designation ?? "",
  companyName: experience?.companyName ?? "",
  employmentType: experience?.employmentType ?? "full-time",
  location: experience?.location ?? "",
  startDate: formatInputDate(experience?.startDate),
  endDate: formatInputDate(experience?.endDate),
  isCurrentlyWorking: experience?.isCurrentlyWorking ?? false,
  description: experience?.description ?? "",
});

export default function ExperienceFormDialog({
  open,
  onOpenChange,
  experience = null,
}) {
  const formId = useId();

  const isEditMode = Boolean(experience);

  const [addExperience, { isLoading: isAdding }] = useAddExperienceMutation();

  const [updateExperience, { isLoading: isUpdating }] =
    useUpdateExperienceMutation();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    setError,
    clearErrors,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({
    resolver: zodResolver(experienceSchema),
    defaultValues: getDefaultValues(experience),
  });

  const isCurrentlyWorking = watch("isCurrentlyWorking");

  const isSaving = isAdding || isUpdating || isSubmitting;

  useEffect(() => {
    if (open) {
      reset(getDefaultValues(experience));
    }
  }, [open, experience, reset]);

  const handleOpenChange = (nextOpen) => {
    if (!isSaving) {
      onOpenChange(nextOpen);
    }
  };

  const onSubmit = async (data) => {
    clearErrors("root.server");

    try {
      const payload = {
        ...data,

        endDate: data.isCurrentlyWorking ? null : data.endDate,
      };

      if (isEditMode) {
        await updateExperience({
          id: experience._id ?? experience.id,
          ...payload,
        }).unwrap();
      } else {
        await addExperience(payload).unwrap();
      }

      onOpenChange(false);
    } catch (error) {
      setError("root.server", {
        type: "server",
        message: error?.data?.message || "Unable to save experience.",
      });
    }
  };

  return (
    <CommonDialog
      open={open}
      onOpenChange={handleOpenChange}
      title={isEditMode ? "Edit Experience" : "Add Experience"}
      description="Add your professional work experience."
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

          <Button
            type="submit"
            form={formId}
            disabled={isSaving || (isEditMode && !isDirty)}
          >
            {isSaving && <LoaderCircle className="size-4 animate-spin" />}

            {isSaving
              ? "Saving..."
              : isEditMode
                ? "Save Changes"
                : "Add Experience"}
          </Button>
        </>
      }
    >
      <form
        id={formId}
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="space-y-4"
      >
        <fieldset disabled={isSaving} className="min-w-0 space-y-4">
          {/* Designation */}
          <ProfileFormField
            name="designation"
            label="Designation"
            required
            error={errors.designation}
          >
            <Input
              id="designation"
              placeholder="Ex: Senior Frontend Developer"
              maxLength={100}
              {...register("designation")}
            />
          </ProfileFormField>

          {/* Company Name */}
          <ProfileFormField
            name="companyName"
            label="Company Name"
            required
            error={errors.companyName}
          >
            <Input
              id="companyName"
              placeholder="Ex: ABC Technologies"
              maxLength={150}
              {...register("companyName")}
            />
          </ProfileFormField>

          {/* Employment Type */}
          <ProfileFormField
            name="employmentType"
            label="Employment Type"
            required
            error={errors.employmentType}
          >
            <select
              id="employmentType"
              className="h-10 w-full rounded-md border bg-background px-3 text-sm"
              {...register("employmentType")}
            >
              {EXPERIENCE_EMPLOYMENT_TYPES.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </ProfileFormField>

          {/* Location */}
          <ProfileFormField
            name="location"
            label="Location"
            error={errors.location}
          >
            <Input
              id="location"
              placeholder="Ex: Gurugram, India"
              maxLength={150}
              {...register("location")}
            />
          </ProfileFormField>

          {/* Currently Working */}
          <label className="flex cursor-pointer items-center gap-3 rounded-lg border p-3">
            <input
              type="checkbox"
              className="size-4 accent-indigo-600"
              {...register("isCurrentlyWorking", {
                onChange: (event) => {
                  if (event.target.checked) {
                    setValue("endDate", "", {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                  }
                },
              })}
            />

            <span className="text-sm">I am currently working in this role</span>
          </label>

          {/* Start and End Dates */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <ProfileFormField
              name="startDate"
              label="Start Date"
              required
              error={errors.startDate}
            >
              <Input id="startDate" type="date" {...register("startDate")} />
            </ProfileFormField>

            <ProfileFormField
              name="endDate"
              label="End Date"
              required={!isCurrentlyWorking}
              error={errors.endDate}
            >
              {isCurrentlyWorking ? (
                <Input value="Present" disabled />
              ) : (
                <Input id="endDate" type="date" {...register("endDate")} />
              )}
            </ProfileFormField>
          </div>

          {/* Description */}
          <ProfileFormField
            name="description"
            label="Description"
            error={errors.description}
          >
            <textarea
              id="description"
              rows={5}
              maxLength={2000}
              placeholder="Describe your roles and responsibilities..."
              className="w-full resize-y rounded-md border bg-transparent p-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              {...register("description")}
            />
          </ProfileFormField>
        </fieldset>

        {/* Server Error */}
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
