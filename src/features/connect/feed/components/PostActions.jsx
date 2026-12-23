import { ThumbsUp, MessageCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "cn";

import {
  useLikePostMutation,
  useUnlikePostMutation,
} from "../services/feedApi";

const PostActions = ({ post, onCommentClick }) => {
  const [
    likePost,
    { isLoading: isLiking, error: likeError, reset: resetLike },
  ] = useLikePostMutation();

  const [
    unlikePost,
    { isLoading: isUnliking, error: unlikeError, reset: resetUnlike },
  ] = useUnlikePostMutation();

  const isUpdating = isLiking || isUnliking;
  const actionError = likeError || unlikeError;

  const handleLike = () => {
    if (isUpdating) return;

    resetLike();
    resetUnlike();

    if (post.isLiked) {
      unlikePost(post._id);
    } else {
      likePost(post._id);
    }
  };

  return (
    <div className="space-y-2 border-t pt-3">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>{post.likesCount || 0} likes</span>
        <span>{post.commentsCount || 0} comments</span>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          className={cn("flex-1", post.isLiked && "text-primary")}
          aria-pressed={Boolean(post.isLiked)}
          disabled={isUpdating}
          onClick={handleLike}
        >
          <ThumbsUp className={cn("size-4", post.isLiked && "fill-current")} />
          {post.isLiked ? "Liked" : "Like"}
        </Button>

        <Button
          variant="ghost"
          className="flex-1"
          disabled={!onCommentClick}
          onClick={onCommentClick}
        >
          <MessageCircle className="size-4" />
          Comment
        </Button>
      </div>

      {actionError && (
        <p className="text-xs text-destructive">
          {actionError.data?.message || "Unable to update like"}
        </p>
      )}
    </div>
  );
};

export default PostActions;
