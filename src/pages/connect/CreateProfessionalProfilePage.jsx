import { Navigate, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle, UserRoundPlus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";

import { useCurrentUser } from "@/hooks/useCurrentUser";

import ProfileFormField from "@/features/connect/components/ProfileFormField";

import { createProfessionalProfileSchema } from "@/features/connect/validators/professionalProfile.schema";

import {
  useGetMyProfessionalProfileQuery,
  useCreateProfessionalProfileMutation,
} from "@/features/connect/services/professionalProfileApi";

export default function CreateProfessionalProfilePage() {
  const navigate = useNavigate();

  const { data: user, isLoading: isUserLoading } = useCurrentUser();

  const isDeveloper = user?.role === "developer";

  const {
    data: profile,
    isLoading: isProfileLoading,
    isError: isProfileError,
    refetch,
  } = useGetMyProfessionalProfileQuery();

  const [createProfessionalProfile] = useCreateProfessionalProfileMutation();

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(createProfessionalProfileSchema),

    defaultValues: {
      headline: "",
      location: "",
      about: "",
      skills: "",
      openToWork: false,
      isPublic: true,
    },
  });

  const onSubmit = async (data) => {
    clearErrors("root");

    try {
      const { openToWork, ...profileData } = data;

      const payload = {
        ...profileData,

        ...(isDeveloper && {
          openToWork,
        }),
      };

      await createProfessionalProfile(payload).unwrap();

      navigate("/dashboard/connect", {
        replace: true,
      });
    } catch (error) {
      setError("root.server", {
        message:
          error?.data?.message || "Unable to create professional profile",
      });
    }
  };

  // Loading state
  if (isUserLoading || isProfileLoading) {
    return (
      <div className="flex justify-center py-12">
        <LoaderCircle className="size-7 animate-spin text-indigo-600" />
      </div>
    );
  }

  // Profile fetch error
  if (isProfileError) {
    return (
      <Card>
        <CardContent className="space-y-4">
          <p className="text-sm text-red-600">
            Unable to fetch professional profile.
          </p>

          <Button variant="outline" onClick={() => refetch()}>
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (!user) {
    return <p>Unable to load user information.</p>;
  }

  // Prevent duplicate profile creation
  if (profile) {
    return <Navigate to="/dashboard/connect" replace />;
  }

  return (
    <Card>
      <CardContent className="space-y-6">
        {/* Header */}
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-indigo-100 p-3">
            <UserRoundPlus className="size-7 text-indigo-600" />
          </div>

          <div>
            <h2 className="text-xl font-semibold">
              Create Professional Profile
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Build your professional identity on SkillHub Connect.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-5"
          noValidate
        >
          {/* Name */}
          <ProfileFormField label="Full Name" name="name">
            <Input id="name" value={user.name || ""} disabled />
          </ProfileFormField>

          {/* Headline */}
          <ProfileFormField
            label="Professional Headline"
            name="headline"
            error={errors.headline}
            required
          >
            <Input
              id="headline"
              placeholder="e.g. Senior Frontend Developer"
              {...register("headline")}
              aria-invalid={!!errors.headline}
              aria-describedby={errors.headline ? "headline-error" : undefined}
            />
          </ProfileFormField>

          {/* Location */}
          <ProfileFormField
            label="Location"
            name="location"
            error={errors.location}
            required
          >
            <Input
              id="location"
              placeholder="e.g. Gurugram, India"
              {...register("location")}
              aria-invalid={!!errors.location}
              aria-describedby={errors.location ? "location-error" : undefined}
            />
          </ProfileFormField>

          {/* About */}
          <ProfileFormField label="About" name="about" error={errors.about}>
            <textarea
              id="about"
              rows={5}
              placeholder="Tell us about yourself..."
              className="w-full resize-y rounded-md border bg-transparent p-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              {...register("about")}
            />
          </ProfileFormField>

          {/* Skills */}
          <ProfileFormField label="Skills" name="skills" error={errors.skills}>
            <Input
              id="skills"
              placeholder="React, Angular, JavaScript"
              {...register("skills")}
            />

            <p className="text-xs text-slate-500">
              Separate skills using commas.
            </p>
          </ProfileFormField>

          {/* Developer-specific field */}
          {isDeveloper && (
            <label className="flex cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                className="size-4 accent-indigo-600"
                {...register("openToWork")}
              />

              <span className="text-sm">I am open to work</span>
            </label>
          )}

          {/* Profile Visibility */}
          <label className="flex cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              className="size-4 accent-indigo-600"
              {...register("isPublic")}
            />

            <span className="text-sm">Make my professional profile public</span>
          </label>

          {/* Server Error */}
          {errors.root?.server && (
            <div
              role="alert"
              className="rounded-md bg-red-50 p-3 text-sm text-red-600"
            >
              {errors.root.server.message}
            </div>
          )}

          {/* Form Actions */}
          <div className="flex justify-end gap-3 border-t pt-4">
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={() => navigate("/dashboard/connect")}
            >
              Cancel
            </Button>

            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <LoaderCircle className="size-4 animate-spin" />}

              {isSubmitting ? "Creating..." : "Create Profile"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
