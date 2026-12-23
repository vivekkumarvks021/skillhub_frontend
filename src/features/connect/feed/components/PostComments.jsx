import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import CommonDialog from "@/components/common/CommonDialog";

import { commentSchema } from "../validators/post.schema";

import {
  useGetPostCommentsQuery,
  useCreateCommentMutation,
  useUpdateCommentMutation,
  useDeleteCommentMutation,
} from "../services/feedApi";

const PostComments = ({ postId, currentUserId }) => {
  const [page, setPage] = useState(1);
  const [editingComment, setEditingComment] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);

  const {
    currentData: data,
    isFetching,
    isError,
  } = useGetPostCommentsQuery({
    postId,
    page,
    limit: 5,
  });

  const [createComment] = useCreateCommentMutation();
  const [updateComment] = useUpdateCommentMutation();

  const [
    deleteComment,
    { isLoading: isDeleting, error: deleteError, reset: resetDelete },
  ] = useDeleteCommentMutation();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(commentSchema),
    defaultValues: {
      content: "",
    },
  });

  const comments = data?.comments || [];
  const content = watch("content");

  const handleCancelEdit = () => {
    setEditingComment(null);
    reset({ content: "" });
  };

  const handleEdit = (comment) => {
    setEditingComment(comment);
    reset({ content: comment.content });
  };

  const onSubmit = async (values) => {
    try {
      if (editingComment) {
        await updateComment({
          postId,
          commentId: editingComment._id,
          data: values,
        }).unwrap();
      } else {
        await createComment({
          postId,
          data: values,
        }).unwrap();

        setPage(1);
      }

      handleCancelEdit();
    } catch (error) {
      setError("root.server", {
        message: error?.data?.message || "Unable to submit comment",
      });
    }
  };

  const handleDelete = async () => {
    if (!pendingDelete) return;

    try {
      await deleteComment({
        postId,
        commentId: pendingDelete._id,
      }).unwrap();

      if (editingComment?._id === pendingDelete._id) {
        handleCancelEdit();
      }

      if (comments.length === 1 && page > 1) {
        setPage((previousPage) => previousPage - 1);
      }

      setPendingDelete(null);
    } catch {
      // Mutation error is displayed inside the dialog.
    }
  };

  return (
    <div className="space-y-4 border-t pt-4">
      {/* Comment Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-2">
        <textarea
          aria-label="Comment"
          rows={2}
          maxLength={1000}
          disabled={isSubmitting}
          placeholder={
            editingComment ? "Edit your comment..." : "Write a comment..."
          }
          className="w-full resize-none rounded-lg border bg-background p-3 text-sm"
          {...register("content")}
        />

        {errors.content && (
          <p className="text-xs text-destructive">{errors.content.message}</p>
        )}

        {errors.root?.server && (
          <p className="text-xs text-destructive">
            {errors.root.server.message}
          </p>
        )}

        <div className="flex justify-end gap-2">
          {editingComment && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={isSubmitting}
              onClick={handleCancelEdit}
            >
              Cancel
            </Button>
          )}

          <Button
            type="submit"
            size="sm"
            disabled={isSubmitting || !content.trim()}
          >
            {isSubmitting
              ? "Submitting..."
              : editingComment
                ? "Update"
                : "Comment"}
          </Button>
        </div>
      </form>

      {/* Comments Listing */}
      {isFetching && !data && (
        <p className="text-sm text-muted-foreground">Loading comments...</p>
      )}

      {isError && (
        <p className="text-sm text-destructive">Unable to fetch comments.</p>
      )}

      {!isFetching && !isError && !comments.length && (
        <p className="text-sm text-muted-foreground">No comments yet.</p>
      )}

      {comments.map((comment) => {
        const isOwner =
          Boolean(currentUserId) &&
          String(comment.author?._id) === String(currentUserId);

        return (
          <div
            key={comment._id}
            className="space-y-2 rounded-lg bg-muted/40 p-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-semibold">
                  {comment.author?.name || "Unknown User"}
                </p>

                <p className="text-xs text-muted-foreground">
                  {new Date(comment.createdAt).toLocaleString("en-IN")}
                  {comment.editedAt && " · Edited"}
                </p>
              </div>

              {isOwner && (
                <div className="flex gap-1">
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label="Edit comment"
                    disabled={isSubmitting || isDeleting}
                    onClick={() => handleEdit(comment)}
                  >
                    <Pencil className="size-4" />
                  </Button>

                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label="Delete comment"
                    className="text-destructive"
                    disabled={isSubmitting || isDeleting}
                    onClick={() => {
                      resetDelete();
                      setPendingDelete(comment);
                    }}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              )}
            </div>

            <p className="whitespace-pre-wrap break-words text-sm">
              {comment.content}
            </p>
          </div>
        );
      })}

      {/* Pagination */}
      {data?.pagination?.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <Button
            size="sm"
            variant="outline"
            disabled={page <= 1 || isFetching || isSubmitting}
            onClick={() => setPage((value) => value - 1)}
          >
            Previous
          </Button>

          <span className="text-xs text-muted-foreground">
            {page} / {data.pagination.totalPages}
          </span>

          <Button
            size="sm"
            variant="outline"
            disabled={
              page >= data.pagination.totalPages || isFetching || isSubmitting
            }
            onClick={() => setPage((value) => value + 1)}
          >
            Next
          </Button>
        </div>
      )}

      {/* Delete Confirmation */}
      {pendingDelete && (
        <CommonDialog
          open
          onOpenChange={(open) => {
            if (!open && !isDeleting) setPendingDelete(null);
          }}
          title="Delete Comment"
          description="Are you sure you want to delete this comment?"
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
                onClick={handleDelete}
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </Button>
            </>
          }
        >
          {deleteError && (
            <p className="text-sm text-destructive">
              {deleteError.data?.message || "Unable to delete comment"}
            </p>
          )}
        </CommonDialog>
      )}
    </div>
  );
};

export default PostComments;
