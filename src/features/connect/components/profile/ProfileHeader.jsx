import { MapPin, UserRound } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const ProfileHeader = ({ profile }) => {
  return (
    <Card className="gap-0 overflow-hidden py-0">
      {/* Cover Image */}
      <div className="h-36 bg-gradient-to-r from-indigo-600 to-violet-500 sm:h-44">
        {profile.coverImageUrl && (
          <img
            src={profile.coverImageUrl}
            alt="Profile cover"
            className="h-full w-full object-cover"
          />
        )}
      </div>

      <CardContent className="px-5 pb-6">
        {/* Profile Image */}
        <div className="relative -mt-14 flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-indigo-100">
          {profile.profileImageUrl ? (
            <img
              src={profile.profileImageUrl}
              alt={profile.user?.name || "Profile"}
              className="h-full w-full object-cover"
            />
          ) : (
            <UserRound className="h-14 w-14 text-indigo-600" />
          )}
        </div>

        {/* Basic Information */}
        <div className="mt-4 space-y-2">
          <h2 className="break-words text-2xl font-bold text-slate-900">
            {profile.user?.name}
          </h2>

          <p className="break-words text-sm text-slate-700">
            {profile.headline}
          </p>

          {profile.location && (
            <div className="flex items-center gap-1 text-sm text-slate-500">
              <MapPin className="size-4 shrink-0" />
              <span>{profile.location}</span>
            </div>
          )}

          <p className="text-xs capitalize text-slate-500">
            {profile.user?.role}
          </p>

          {profile.user?.role === "developer" && profile.openToWork && (
            <span className="inline-block rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
              Open to work
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default ProfileHeader;
