import { MapPin, UserRound } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export default function ProfileHeader({ profile, actions }) {
  const user = profile.user;

  return (
    <Card className="gap-0 overflow-hidden py-0">
      {/* Cover Image */}
      <div className="relative h-36 bg-gradient-to-r from-indigo-600 to-violet-500 sm:h-52">
        {profile.coverImageUrl && (
          <img
            src={profile.coverImageUrl}
            alt="Profile cover"
            className="h-full w-full object-cover"
          />
        )}

        {/* Profile Avatar */}
        <div
          className="
            absolute -bottom-12 left-5 z-10
            flex h-24 w-24 shrink-0
            items-center justify-center
            overflow-hidden rounded-full
            border-4 border-white bg-indigo-100
            sm:-bottom-16 sm:h-32 sm:w-32
          "
        >
          {profile.profileImageUrl ? (
            <img
              src={profile.profileImageUrl}
              alt={user?.name || "Profile"}
              className="h-full w-full object-cover"
            />
          ) : (
            <UserRound className="h-12 w-12 text-indigo-600 sm:h-16 sm:w-16" />
          )}
        </div>
      </div>

      {/* Profile Information */}
      <CardContent className="px-5 pb-6 pt-16 sm:pt-20">
        <div className="space-y-2">
          {/* Name and Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="min-w-0 break-words text-2xl font-bold text-slate-900">
              {user?.name}
            </h2>

            {actions && (
              <div className="flex shrink-0 items-center gap-2">{actions}</div>
            )}
          </div>

          <p className="break-words text-base text-slate-700">
            {profile.headline}
          </p>

          {profile.location && (
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <MapPin className="size-4 shrink-0" />
              <span>{profile.location}</span>
            </div>
          )}

          <p className="text-sm capitalize text-slate-500">{user?.role}</p>

          {user?.role === "developer" && profile.openToWork && (
            <span className="inline-block rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
              Open to work
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
