import { Pencil, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

import PostActions from "./PostActions";

const getInitials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase() || "U";

const PostCard = ({
  post,
  currentUserId,
  onEdit,
  onDelete,
  onCommentClick,
  children,
}) => {
  const isOwner =
    Boolean(currentUserId) &&
    String(post.author?._id) === String(currentUserId);

  return (
    <article className="space-y-4 rounded-xl border bg-card p-4">
      {/* Author Information */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar className="size-10">
            <AvatarFallback>{getInitials(post.author?.name)}</AvatarFallback>
          </Avatar>

          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold">
              {post.author?.name || "Unknown User"}
            </h3>

            <p className="text-xs capitalize text-muted-foreground">
              {post.author?.role}
            </p>

            <p className="text-xs text-muted-foreground">
              {new Date(post.createdAt).toLocaleString("en-IN")}

              {post.editedAt && " · Edited"}
            </p>
          </div>
        </div>

        {/* Owner Actions */}
        {isOwner && (
          <div className="flex items-center gap-1">
            {onEdit && (
              <Button
                variant="ghost"
                size="icon"
                aria-label="Edit post"
                onClick={() => onEdit(post)}
              >
                <Pencil className="size-4" />
              </Button>
            )}

            {onDelete && (
              <Button
                variant="ghost"
                size="icon"
                aria-label="Delete post"
                className="text-destructive"
                onClick={() => onDelete(post)}
              >
                <Trash2 className="size-4" />
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Post Content */}
      <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
        {post.content}
      </p>

      {/* Post Actions */}
      <PostActions
        post={post}
        onCommentClick={onCommentClick ? () => onCommentClick(post) : undefined}
      />

      {/* Comments Section */}
      {children}
    </article>
  );
};

export default PostCard;
