import { useId, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, X, LoaderCircle } from "lucide-react";

import CommonDialog from "@/components/common/CommonDialog";
import ProfileFormField from "@/features/connect/components/ProfileFormField";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { manageSkillsSchema } from "@/features/connect/validators/professionalProfile.schema";

import { useUpdateSkillsMutation } from "@/features/connect/services/professionalProfileApi";

export default function ManageSkillsDialog({
  open,
  onOpenChange,
  skills = [],
}) {
  const formId = useId();

  const [newSkill, setNewSkill] = useState("");
  const [skillError, setSkillError] = useState("");

  const [updateSkills, { isLoading }] = useUpdateSkillsMutation();

  const {
    watch,
    setValue,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isDirty, isSubmitting },
  } = useForm({
    resolver: zodResolver(manageSkillsSchema),
    defaultValues: {
      skills: [...skills],
    },
  });

  const currentSkills = watch("skills");

  const isSaving = isLoading || isSubmitting;

  // Add skill locally
  const handleAddSkill = () => {
    const value = newSkill.trim();

    if (!value) {
      setSkillError("Please enter a skill.");
      return;
    }

    const updatedSkills = [...currentSkills, value];

    const result = manageSkillsSchema.safeParse({
      skills: updatedSkills,
    });

    if (!result.success) {
      setSkillError(result.error.issues[0].message);
      return;
    }

    setValue("skills", result.data.skills, {
      shouldDirty: true,
      shouldValidate: true,
    });

    setNewSkill("");
    setSkillError("");
    clearErrors("root.server");
  };

  // Remove skill locally
  const handleRemoveSkill = (skill) => {
    const updatedSkills = currentSkills.filter((item) => item !== skill);

    setValue("skills", updatedSkills, {
      shouldDirty: true,
      shouldValidate: true,
    });

    setSkillError("");
    clearErrors("root.server");
  };

  // Add skill on Enter
  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.nativeEvent.isComposing) {
      event.preventDefault();
      handleAddSkill();
    }
  };

  // Prevent closing while saving
  const handleOpenChange = (nextOpen) => {
    if (!isSaving) {
      onOpenChange(nextOpen);
    }
  };

  // Save all skills
  const onSubmit = async (data) => {
    clearErrors("root.server");

    if (newSkill.trim()) {
      setSkillError("Please add the entered skill before saving.");
      return;
    }

    try {
      await updateSkills(data.skills).unwrap();

      onOpenChange(false);
    } catch (error) {
      setError("root.server", {
        type: "server",
        message: error?.data?.message || "Unable to update skills.",
      });
    }
  };

  return (
    <CommonDialog
      open={open}
      onOpenChange={handleOpenChange}
      title="Manage Skills"
      description="Add or remove your professional skills."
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
        className="space-y-5"
        noValidate
      >
        {/* Add Skill */}
        <ProfileFormField
          name="newSkill"
          label="Add Skill"
          error={skillError ? { message: skillError } : undefined}
        >
          <div className="flex items-center gap-2">
            <Input
              id="newSkill"
              placeholder="Ex: React.js, TypeScript"
              value={newSkill}
              maxLength={80}
              disabled={isSaving}
              aria-invalid={!!skillError}
              onChange={(event) => {
                setNewSkill(event.target.value);
                setSkillError("");
              }}
              onKeyDown={handleKeyDown}
            />

            <Button
              type="button"
              variant="outline"
              disabled={isSaving || !newSkill.trim()}
              onClick={handleAddSkill}
            >
              <Plus className="size-4" />
              Add
            </Button>
          </div>
        </ProfileFormField>

        {/* Selected Skills */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Your Skills</h3>

            <span className="text-xs text-muted-foreground">
              {currentSkills.length}/50
            </span>
          </div>

          {currentSkills.length === 0 ? (
            <div className="rounded-lg border border-dashed p-6 text-center">
              <p className="text-sm text-muted-foreground">
                No skills added yet.
              </p>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2 rounded-lg border p-3">
              {currentSkills.map((skill) => (
                <div
                  key={skill}
                  className="inline-flex max-w-full items-center gap-2 rounded-full border bg-muted px-3 py-1.5"
                >
                  <span className="min-w-0 break-all text-sm font-medium">
                    {skill}
                  </span>

                  <button
                    type="button"
                    disabled={isSaving}
                    aria-label={`Remove ${skill}`}
                    className="shrink-0 rounded-full p-0.5 text-muted-foreground transition-colors hover:bg-red-100 hover:text-red-600"
                    onClick={() => handleRemoveSkill(skill)}
                  >
                    <X className="size-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {errors.skills?.message && (
            <p className="text-sm text-red-600">{errors.skills.message}</p>
          )}
        </section>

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
