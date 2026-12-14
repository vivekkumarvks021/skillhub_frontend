import { useId } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle } from "lucide-react";

import CommonDialog from "@/components/common/CommonDialog";
import ProfileFormField from "@/features/connect/components/ProfileFormField";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { educationSchema } from "@/features/connect/validators/professionalProfile.schema";

import {
  useAddEducationMutation,
  useUpdateEducationMutation,
} from "@/features/connect/services/professionalProfileApi";

const formatInputDate = (value) => {
  return value ? value.slice(0, 10) : "";
};

const getDefaultValues = (education) => ({
  institution: education?.institution ?? "",
  degree: education?.degree ?? "",
  fieldOfStudy: education?.fieldOfStudy ?? "",
  startDate: formatInputDate(education?.startDate),
  endDate: formatInputDate(education?.endDate),
  description: education?.description ?? "",
});

export default function EducationFormDialog({
  open,
  onOpenChange,
  education = null,
}) {
  const formId = useId();

  const isEditMode = Boolean(education);

  const [addEducation, { isLoading: isAdding }] = useAddEducationMutation();

  const [updateEducation, { isLoading: isUpdating }] =
    useUpdateEducationMutation();

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isDirty, isSubmitting },
  } = useForm({
    resolver: zodResolver(educationSchema),
    defaultValues: getDefaultValues(education),
  });

  const isSaving = isAdding || isUpdating || isSubmitting;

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
        endDate: data.endDate || null,
      };

      if (isEditMode) {
        const id = education._id ?? education.id;

        if (!id) {
          throw new Error("Education ID is missing.");
        }

        await updateEducation({
          id,
          ...payload,
        }).unwrap();
      } else {
        await addEducation(payload).unwrap();
      }

      onOpenChange(false);
    } catch (error) {
      setError("root.server", {
        type: "server",
        message:
          error?.data?.message ||
          error?.message ||
          "Unable to save education details.",
      });
    }
  };

  return (
    <CommonDialog
      open={open}
      onOpenChange={handleOpenChange}
      title={isEditMode ? "Edit Education" : "Add Education"}
      description="Add your educational qualifications."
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
                : "Add Education"}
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
          {/* Institution */}
          <ProfileFormField
            name="institution"
            label="School / University"
            required
            error={errors.institution}
          >
            <Input
              id="institution"
              placeholder="Ex: Delhi University"
              {...register("institution")}
              aria-invalid={!!errors.institution}
            />
          </ProfileFormField>

          {/* Degree */}
          <ProfileFormField
            name="degree"
            label="Degree"
            required
            error={errors.degree}
          >
            <Input
              id="degree"
              placeholder="Ex: Bachelor of Technology"
              {...register("degree")}
              aria-invalid={!!errors.degree}
            />
          </ProfileFormField>

          {/* Field of Study */}
          <ProfileFormField
            name="fieldOfStudy"
            label="Field of Study"
            error={errors.fieldOfStudy}
          >
            <Input
              id="fieldOfStudy"
              placeholder="Ex: Computer Science"
              {...register("fieldOfStudy")}
            />
          </ProfileFormField>

          {/* Start and End Dates */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <ProfileFormField
              name="startDate"
              label="Start Date"
              required
              error={errors.startDate}
            >
              <Input
                id="startDate"
                type="date"
                {...register("startDate")}
                aria-invalid={!!errors.startDate}
              />
            </ProfileFormField>

            <ProfileFormField
              name="endDate"
              label="End Date"
              error={errors.endDate}
            >
              <Input
                id="endDate"
                type="date"
                {...register("endDate")}
                aria-invalid={!!errors.endDate}
              />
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
              rows={4}
              placeholder="Describe your academic achievements, activities..."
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
