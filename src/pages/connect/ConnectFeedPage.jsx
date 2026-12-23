import { useState } from "react";
import { Link } from "react-router-dom";
import { LoaderCircle, UserRoundPlus, FileText } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import CommonDialog from "@/components/common/CommonDialog";

import { useCurrentUser } from "@/hooks/useCurrentUser";

import ConnectLeftSidebar from "@/features/connect/components/ConnectLeftSidebar";
import ConnectRightSidebar from "@/features/connect/components/ConnectRightSidebar";

import CreatePostCard from "@/features/connect/feed/components/CreatePostCard";
import PostCard from "@/features/connect/feed/components/PostCard";
import PostComments from "@/features/connect/feed/components/PostComments";
import EditPostDialog from "@/features/connect/feed/components/EditPostDialog";

import { useGetMyProfessionalProfileQuery } from "@/features/connect/services/professionalProfileApi";

import {
  useGetFeedPostsQuery,
  useDeletePostMutation,
} from "@/features/connect/feed/services/feedApi";

export default function ConnectFeedPage() {
  const { data: user } = useCurrentUser();

  const currentUserId = user?._id || user?.id;

  const [page, setPage] = useState(1);
  const [editingPost, setEditingPost] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [expandedPostId, setExpandedPostId] = useState(null);

  const {
    data: profile,
    isLoading: isProfileLoading,
    isError: isProfileError,
    refetch: refetchProfile,
  } = useGetMyProfessionalProfileQuery();

  const {
    currentData: feedData,
    isFetching: isFeedFetching,
    isError: isFeedError,
    refetch: refetchFeed,
  } = useGetFeedPostsQuery({
    page,
    limit: 10,
  });

  const [
    deletePost,
    { isLoading: isDeleting, error: deleteError, reset: resetDelete },
  ] = useDeletePostMutation();

  const posts = feedData?.posts || [];

  const handleToggleComments = (post) => {
    setExpandedPostId((previousId) =>
      previousId === post._id ? null : post._id,
    );
  };

  const handleDeletePost = async () => {
    if (!pendingDelete) return;

    try {
      await deletePost(pendingDelete._id).unwrap();

      if (expandedPostId === pendingDelete._id) {
        setExpandedPostId(null);
      }

      if (posts.length === 1 && page > 1) {
        setPage((value) => value - 1);
      }

      setPendingDelete(null);
    } catch {
      // Error is handled inside the confirmation dialog.
    }
  };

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
          {/* Profile Loading */}
          {isProfileLoading && (
            <Card>
              <CardContent className="flex justify-center py-8">
                <LoaderCircle className="size-6 animate-spin text-indigo-600" />
              </CardContent>
            </Card>
          )}

          {/* Profile Error */}
          {isProfileError && (
            <Card>
              <CardContent className="space-y-3">
                <p className="text-sm text-destructive">
                  Unable to fetch professional profile.
                </p>

                <Button variant="outline" onClick={() => refetchProfile()}>
                  Retry
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Profile Onboarding */}
          {!isProfileLoading && !isProfileError && profile === null && (
            <Card>
              <CardContent className="space-y-4">
                <UserRoundPlus className="size-8 text-indigo-600" />

                <h2 className="text-lg font-semibold">
                  Complete your professional profile
                </h2>

                <p className="text-sm text-muted-foreground">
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

          {/* Create Post */}
          {!isProfileLoading && !isProfileError && profile && (
            <CreatePostCard onCreated={() => setPage(1)} />
          )}

          {/* Feed Loading */}
          {isFeedFetching && !feedData && (
            <Card>
              <CardContent className="flex justify-center py-8">
                <LoaderCircle className="size-6 animate-spin text-indigo-600" />
              </CardContent>
            </Card>
          )}

          {/* Feed Error */}
          {isFeedError && (
            <Card>
              <CardContent className="space-y-3 text-center">
                <p className="text-sm text-destructive">Unable to load feed.</p>

                <Button variant="outline" onClick={() => refetchFeed()}>
                  Retry
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Feed Empty State */}
          {!isFeedFetching && !isFeedError && !posts.length && (
            <Card>
              <CardContent className="space-y-2 py-10 text-center">
                <FileText className="mx-auto size-10 text-muted-foreground" />

                <h2 className="font-semibold">No posts yet</h2>

                <p className="text-sm text-muted-foreground">
                  Professional posts and job opportunities will appear here.
                </p>
              </CardContent>
            </Card>
          )}

          {/* Feed Posts */}
          {posts.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              currentUserId={currentUserId}
              onEdit={setEditingPost}
              onDelete={(selectedPost) => {
                resetDelete();
                setPendingDelete(selectedPost);
              }}
              onCommentClick={handleToggleComments}
            >
              {expandedPostId === post._id && (
                <PostComments postId={post._id} currentUserId={currentUserId} />
              )}
            </PostCard>
          ))}

          {/* Feed Pagination */}
          {feedData?.pagination?.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3">
              <Button
                size="sm"
                variant="outline"
                disabled={page <= 1 || isFeedFetching}
                onClick={() => setPage((value) => value - 1)}
              >
                Previous
              </Button>

              <span className="text-sm text-muted-foreground">
                {page} / {feedData.pagination.totalPages}
              </span>

              <Button
                size="sm"
                variant="outline"
                disabled={
                  page >= feedData.pagination.totalPages || isFeedFetching
                }
                onClick={() => setPage((value) => value + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </section>

        {/* Right Sidebar */}
        <div className="hidden @min-[1100px]:block">
          <ConnectRightSidebar />
        </div>
      </div>

      {/* Edit Post Dialog */}
      {editingPost && (
        <EditPostDialog
          key={editingPost._id}
          post={editingPost}
          open
          onOpenChange={(open) => {
            if (!open) setEditingPost(null);
          }}
        />
      )}

      {/* Delete Post Confirmation */}
      {pendingDelete && (
        <CommonDialog
          open
          onOpenChange={(open) => {
            if (!open && !isDeleting) {
              setPendingDelete(null);
            }
          }}
          title="Delete Post"
          description="Are you sure you want to delete this post?"
          closeDisabled={isDeleting}
          footer={
            <>
              <Button
                variant="outline"
                disabled={isDeleting}
                onClick={() => setPendingDelete(null)}
              >
                Cancel
              </Button>

              <Button
                variant="destructive"
                disabled={isDeleting}
                onClick={handleDeletePost}
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </Button>
            </>
          }
        >
          {deleteError && (
            <p className="text-sm text-destructive">
              {deleteError.data?.message || "Unable to delete post"}
            </p>
          )}
        </CommonDialog>
      )}
    </div>
  );
}
