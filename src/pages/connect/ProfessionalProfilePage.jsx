import { Navigate } from "react-router-dom";
import { LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";

import { useGetMyProfessionalProfileQuery } from "@/features/connect/services/professionalProfileApi";

import ProfileHeader from "@/features/connect/components/profile/ProfileHeader";
import ProfileAbout from "@/features/connect/components/profile/ProfileAbout";
import ProfileExperience from "@/features/connect/components/profile/ProfileExperience";
import ProfileEducation from "@/features/connect/components/profile/ProfileEducation";
import ProfileSkills from "@/features/connect/components/profile/ProfileSkills";
import ProfileSocialLinks from "@/features/connect/components/profile/ProfileSocialLinks";

const ProfessionalProfilePage = () => {
  const {
    data: profile,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetMyProfessionalProfileQuery();

  // Loading state
  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <LoaderCircle className="size-7 animate-spin text-indigo-600" />
      </div>
    );
  }

  // Error state
  if (isError) {
    return (
      <div className="space-y-3 rounded-lg border bg-white p-5">
        <p className="text-sm text-red-600">
          {error?.data?.message || "Unable to fetch professional profile."}
        </p>

        <Button variant="outline" onClick={() => refetch()}>
          Retry
        </Button>
      </div>
    );
  }

  // Profile not created
  if (profile === null) {
    return <Navigate to="/dashboard/connect/profile/create" replace />;
  }

  if (!profile) {
    return <p>Profile unavailable.</p>;
  }

  return (
    <div className="min-w-0 space-y-4">
      <ProfileHeader profile={profile} />

      <ProfileAbout about={profile.about} />

      <ProfileExperience experience={profile.experience} />

      <ProfileEducation education={profile.education} />

      <ProfileSkills skills={profile.skills} />

      <ProfileSocialLinks socialLinks={profile.socialLinks} />
    </div>
  );
};

export default ProfessionalProfilePage;
