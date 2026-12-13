import { useNavigate } from "react-router-dom";
import { UserRound, UserRoundPlus, MapPin, LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useCurrentUser } from "@/hooks/useCurrentUser";

import { useGetMyProfessionalProfileQuery } from "@/features/connect/services/professionalProfileApi";

export default function ConnectLeftSidebar() {
  const navigate = useNavigate();

  const { data: user } = useCurrentUser();

  const {
    data: profile,
    isLoading,
    isError,
    refetch,
  } = useGetMyProfessionalProfileQuery();

  // Loading state
  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex justify-center py-10">
          <LoaderCircle className="size-6 animate-spin text-indigo-600" />
        </CardContent>
      </Card>
    );
  }

  // Error state
  if (isError) {
    return (
      <Card>
        <CardContent className="space-y-3">
          <p className="text-sm text-red-600">
            Unable to fetch professional profile.
          </p>

          <Button
            variant="outline"
            className="w-full"
            onClick={() => refetch()}
          >
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  const hasProfile = Boolean(profile);

  return (
    <aside className="space-y-4">
      {/* Profile Card */}
      <Card className="gap-0 overflow-hidden py-0">
        {/* Cover Image */}
        <div className="h-24 bg-gradient-to-r from-indigo-600 to-violet-500">
          {profile?.coverImageUrl && (
            <img
              src={profile.coverImageUrl}
              alt="Profile cover"
              className="h-full w-full object-cover"
            />
          )}
        </div>

        <CardContent className="px-4 pb-5">
          {/* Profile Image */}
          <div className="relative -mt-9 flex size-20 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-indigo-100">
            {profile?.profileImageUrl ? (
              <img
                src={profile.profileImageUrl}
                alt={user?.name || "Profile"}
                className="h-full w-full object-cover"
              />
            ) : (
              <UserRound className="size-9 text-indigo-600" />
            )}
          </div>

          {/* User Details */}
          <div className="mt-3 space-y-1">
            <h2 className="font-semibold text-slate-900">
              {profile?.user?.name || user?.name}
            </h2>

            <p className="text-sm text-slate-500">
              {profile?.headline || user?.role}
            </p>

            {profile?.location && (
              <div className="flex items-center gap-1 text-xs text-slate-500">
                <MapPin className="size-3.5 shrink-0" />
                <span>{profile.location}</span>
              </div>
            )}

            {user?.role === "developer" && profile?.openToWork && (
              <span className="inline-block rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-700">
                Open to work
              </span>
            )}
          </div>

          {/* Profile Action */}
          <div className="mt-4">
            {hasProfile ? (
              <Button
                variant="outline"
                className="w-full"
                onClick={() => navigate("/dashboard/connect/profile/me")}
              >
                View Profile
              </Button>
            ) : (
              <div className="space-y-3 border-t pt-4">
                <h3 className="text-sm font-semibold">
                  Create your professional profile
                </h3>

                <p className="text-xs leading-relaxed text-slate-500">
                  Showcase your skills, build your network and discover career
                  opportunities.
                </p>

                <Button
                  className="w-full"
                  onClick={() => navigate("/dashboard/connect/profile/create")}
                >
                  <UserRoundPlus className="size-4" />
                  Create Profile
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Network Overview */}
      {hasProfile && (
        <Card>
          <CardContent className="space-y-4">
            <h3 className="text-sm font-semibold">Network Overview</h3>

            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Connections</span>
              <span className="font-medium">—</span>
            </div>

            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Followers</span>
              <span className="font-medium">—</span>
            </div>

            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Following</span>
              <span className="font-medium">—</span>
            </div>
          </CardContent>
        </Card>
      )}
    </aside>
  );
}
