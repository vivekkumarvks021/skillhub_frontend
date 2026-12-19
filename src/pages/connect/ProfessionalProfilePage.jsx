import { Navigate } from "react-router-dom";
import { LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";

import { useGetMyProfessionalProfileQuery } from "@/features/connect/services/professionalProfileApi";

import ProfileHeader from "@/features/connect/components/profile/header/ProfileHeader";
import ProfileAbout from "@/features/connect/components/profile/about/ProfileAbout";
import ProfileExperience from "@/features/connect/components/profile/experience/ProfileExperience";
import ProfileEducation from "@/features/connect/components/profile/education/ProfileEducation";
import ProfileSkills from "@/features/connect/components/profile/skills/ProfileSkills";
import ProfileSocialLinks from "@/features/connect/components/profile/social-links/ProfileSocialLinks";
import ProfileRightSidebar from "@/features/connect/components/profile/ProfileRightSidebar";

import EditProfessionalProfileDialog from "@/features/connect/components/profile/header/EditProfessionalProfileDialog";

export default function ProfessionalProfilePage() {
  const {
    data: profile,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetMyProfessionalProfileQuery();

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <LoaderCircle className="size-7 animate-spin text-indigo-600" />
      </div>
    );
  }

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

  if (profile === null) {
    return <Navigate to="/dashboard/connect/profile/create" replace />;
  }

  if (!profile) {
    return <p>Profile unavailable.</p>;
  }

  return (
    <div className="@container mx-auto w-full max-w-[1200px]">
      <div
        className="
          grid min-w-0 grid-cols-1 items-start gap-5
          @min-[900px]:grid-cols-[minmax(0,1fr)_280px]
        "
      >
        {/* Main Profile Content */}
        <section className="min-w-0 space-y-4">
          <ProfileHeader
            profile={profile}
            actions={<EditProfessionalProfileDialog profile={profile} />}
          />

          <ProfileAbout about={profile.about} editable />

          <ProfileExperience experience={profile.experience} editable />

          <ProfileEducation education={profile.education} editable />

          <ProfileSkills skills={profile.skills} editable />

          <ProfileSocialLinks socialLinks={profile.socialLinks} editable />
        </section>

        {/* Profile Right Sidebar */}
        <ProfileRightSidebar profile={profile} />
      </div>
    </div>
  );
}
