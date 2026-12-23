import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import CommonDialog from "@/components/common/CommonDialog";
import { Button } from "@/components/ui/button";

import { postSchema } from "../validators/post.schema";
import { useUpdatePostMutation } from "../services/feedApi";

const EditPostDialog = ({ post, open, onOpenChange }) => {
  const [updatePost] = useUpdatePostMutation();

  const {
    register,
    handleSubmit,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(postSchema),
    defaultValues: {
      content: post.content,
    },
  });

  const content = watch("content");

  const onSubmit = async (values) => {
    try {
      await updatePost({
        postId: post._id,
        data: values,
      }).unwrap();

      onOpenChange(false);
    } catch (error) {
      setError("root.server", {
        message: error?.data?.message || "Unable to update post",
      });
    }
  };

  return (
    <CommonDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Edit Post"
      closeDisabled={isSubmitting}
      footer={
        <>
          <Button
            variant="outline"
            disabled={isSubmitting}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            form="edit-post-form"
            disabled={isSubmitting || !content.trim()}
          >
            {isSubmitting ? "Saving..." : "Save Changes"}
          </Button>
        </>
      }
    >
      <form
        id="edit-post-form"
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-3"
      >
        <textarea
          aria-label="Post content"
          rows={6}
          maxLength={3000}
          disabled={isSubmitting}
          className="w-full resize-none rounded-lg border bg-background p-3 text-sm"
          {...register("content")}
        />

        <p className="text-right text-xs text-muted-foreground">
          {content.length}/3000
        </p>

        {errors.content && (
          <p className="text-xs text-destructive">{errors.content.message}</p>
        )}

        {errors.root?.server && (
          <p className="text-sm text-destructive">
            {errors.root.server.message}
          </p>
        )}
      </form>
    </CommonDialog>
  );
};

export default EditPostDialog;
