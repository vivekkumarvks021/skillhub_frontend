import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";

import { postSchema } from "../validators/post.schema";
import { useCreatePostMutation } from "../services/feedApi";

const CreatePostCard = ({ onCreated }) => {
  const [createPost] = useCreatePostMutation();

  const {
    register,
    handleSubmit,
    watch,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(postSchema),
    defaultValues: {
      content: "",
    },
  });

  const content = watch("content");

  const onSubmit = async (values) => {
    try {
      await createPost(values).unwrap();

      reset();
      onCreated?.();
    } catch (error) {
      setError("root.server", {
        message: error?.data?.message || "Unable to create post",
      });
    }
  };

  return (
    <div className="space-y-3 rounded-xl border bg-card p-4">
      <h3 className="text-sm font-semibold">Create a post</h3>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <textarea
          aria-label="Post content"
          rows={4}
          maxLength={3000}
          placeholder="Share something with your network..."
          disabled={isSubmitting}
          className="w-full resize-none rounded-lg border bg-background p-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          {...register("content")}
        />

        {errors.content && (
          <p className="text-xs text-destructive">{errors.content.message}</p>
        )}

        {errors.root?.server && (
          <p className="text-sm text-destructive">
            {errors.root.server.message}
          </p>
        )}

        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">
            {content.length}/3000
          </span>

          <Button type="submit" disabled={isSubmitting || !content.trim()}>
            {isSubmitting ? "Posting..." : "Post"}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default CreatePostCard;
