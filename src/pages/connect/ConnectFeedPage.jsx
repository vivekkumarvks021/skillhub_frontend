import { Link } from "react-router-dom";
import {
  LoaderCircle,
  UserRoundPlus,
  UserRound,
  Image,
  FileText,
  ChartNoAxesColumn,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

import ConnectLeftSidebar from "@/features/connect/components/ConnectLeftSidebar";
import ConnectRightSidebar from "@/features/connect/components/ConnectRightSidebar";

import { useGetMyProfessionalProfileQuery } from "@/features/connect/services/professionalProfileApi";

export default function ConnectFeedPage() {
  const {
    data: profile,
    isLoading,
    isError,
    refetch,
  } = useGetMyProfessionalProfileQuery();

  return (
    <div className="@container">
      <div
        className="
          grid min-w-0 grid-cols-1 items-start gap-5
          @min-[760px]:grid-cols-[220px_minmax(0,1fr)]
          @min-[1100px]:grid-cols-[220px_minmax(0,1fr)_260px]
        "
      >
        {/* Left Sidebar */}
        <div className="hidden @min-[760px]:block">
          <ConnectLeftSidebar />
        </div>

        {/* Main Feed */}
        <section className="min-w-0 space-y-4">
          {isLoading && (
            <Card>
              <CardContent className="flex justify-center py-8">
                <LoaderCircle className="size-6 animate-spin text-indigo-600" />
              </CardContent>
            </Card>
          )}

          {isError && (
            <Card>
              <CardContent className="space-y-3">
                <p className="text-sm text-red-600">
                  Unable to fetch professional profile.
                </p>

                <Button variant="outline" onClick={() => refetch()}>
                  Retry
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Profile Onboarding */}
          {!isLoading && !isError && profile === null && (
            <Card>
              <CardContent className="space-y-4">
                <UserRoundPlus className="size-8 text-indigo-600" />

                <h2 className="text-lg font-semibold">
                  Complete your professional profile
                </h2>

                <p className="text-sm text-slate-500">
                  Create your profile to publish posts, connect with
                  professionals and discover career opportunities.
                </p>

                <Link
                  to="/dashboard/connect/profile/create"
                  className="inline-flex rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                >
                  Create Profile
                </Link>
              </CardContent>
            </Card>
          )}

          {/* Create Post Placeholder */}
          {!isError && profile && (
            <Card>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-indigo-100">
                    {profile.profileImageUrl ? (
                      <img
                        src={profile.profileImageUrl}
                        alt={profile.user?.name || "Profile"}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <UserRound className="size-6 text-indigo-600" />
                    )}
                  </div>

                  <button
                    type="button"
                    disabled
                    className="min-w-0 flex-1 rounded-full border px-4 py-3 text-left text-sm text-slate-500"
                  >
                    Start a post...
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Button variant="ghost" disabled>
                    <Image className="size-5 text-blue-600" />
                    Media
                  </Button>

                  <Button variant="ghost" disabled>
                    <FileText className="size-5 text-orange-600" />
                    Article
                  </Button>

                  <Button variant="ghost" disabled>
                    <ChartNoAxesColumn className="size-5 text-green-600" />
                    Poll
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Feed Empty State */}
          <Card>
            <CardContent className="space-y-2 py-10 text-center">
              <FileText className="mx-auto size-10 text-slate-300" />

              <h2 className="font-semibold">Your Feed</h2>

              <p className="text-sm text-slate-500">
                Professional posts and job opportunities will appear here.
              </p>
            </CardContent>
          </Card>
        </section>

        {/* Right Sidebar */}
        <div className="hidden @min-[1100px]:block">
          <ConnectRightSidebar />
        </div>
      </div>
    </div>
  );
}
