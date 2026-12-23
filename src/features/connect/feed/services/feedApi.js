import { baseApi } from "@/services/baseApi";

const FEED_URL = "/connect/feed";

export const feedApi = baseApi
  .enhanceEndpoints({
    addTagTypes: ["FeedPost", "PostComment"],
  })
  .injectEndpoints({
    endpoints: (builder) => ({
      getFeedPosts: builder.query({
        query: ({ page = 1, limit = 10 } = {}) => ({
          url: FEED_URL,
          params: { page, limit },
        }),

        transformResponse: (response) => response.data,

        providesTags: (result) => [
          { type: "FeedPost", id: "LIST" },

          ...(result?.posts || []).map((post) => ({
            type: "FeedPost",
            id: post._id,
          })),
        ],
      }),

      createPost: builder.mutation({
        query: (data) => ({
          url: `${FEED_URL}/posts`,
          method: "POST",
          body: data,
        }),

        invalidatesTags: [{ type: "FeedPost", id: "LIST" }],
      }),

      updatePost: builder.mutation({
        query: ({ postId, data }) => ({
          url: `${FEED_URL}/posts/${postId}`,
          method: "PATCH",
          body: data,
        }),

        invalidatesTags: (result, error, { postId }) => [
          { type: "FeedPost", id: postId },
        ],
      }),

      deletePost: builder.mutation({
        query: (postId) => ({
          url: `${FEED_URL}/posts/${postId}`,
          method: "DELETE",
        }),

        invalidatesTags: (result, error, postId) => [
          { type: "FeedPost", id: postId },
          { type: "FeedPost", id: "LIST" },
        ],
      }),

      likePost: builder.mutation({
        query: (postId) => ({
          url: `${FEED_URL}/posts/${postId}/like`,
          method: "PUT",
        }),

        invalidatesTags: (result, error, postId) => [
          { type: "FeedPost", id: postId },
        ],
      }),

      unlikePost: builder.mutation({
        query: (postId) => ({
          url: `${FEED_URL}/posts/${postId}/like`,
          method: "DELETE",
        }),

        invalidatesTags: (result, error, postId) => [
          { type: "FeedPost", id: postId },
        ],
      }),

      getPostComments: builder.query({
        query: ({ postId, page = 1, limit = 10 }) => ({
          url: `${FEED_URL}/posts/${postId}/comments`,
          params: { page, limit },
        }),

        transformResponse: (response) => response.data,

        providesTags: (result, error, { postId }) => [
          { type: "PostComment", id: `POST-${postId}` },

          ...(result?.comments || []).map((comment) => ({
            type: "PostComment",
            id: comment._id,
          })),
        ],
      }),

      createComment: builder.mutation({
        query: ({ postId, data }) => ({
          url: `${FEED_URL}/posts/${postId}/comments`,
          method: "POST",
          body: data,
        }),

        invalidatesTags: (result, error, { postId }) => [
          { type: "PostComment", id: `POST-${postId}` },
          { type: "FeedPost", id: postId },
        ],
      }),

      updateComment: builder.mutation({
        query: ({ postId, commentId, data }) => ({
          url: `${FEED_URL}/posts/${postId}/comments/${commentId}`,
          method: "PATCH",
          body: data,
        }),

        invalidatesTags: (result, error, { commentId }) => [
          { type: "PostComment", id: commentId },
        ],
      }),

      deleteComment: builder.mutation({
        query: ({ postId, commentId }) => ({
          url: `${FEED_URL}/posts/${postId}/comments/${commentId}`,
          method: "DELETE",
        }),

        invalidatesTags: (result, error, { postId, commentId }) => [
          { type: "PostComment", id: commentId },
          { type: "PostComment", id: `POST-${postId}` },
          { type: "FeedPost", id: postId },
        ],
      }),
    }),
  });

export const {
  useGetFeedPostsQuery,
  useCreatePostMutation,
  useUpdatePostMutation,
  useDeletePostMutation,
  useLikePostMutation,
  useUnlikePostMutation,
  useGetPostCommentsQuery,
  useCreateCommentMutation,
  useUpdateCommentMutation,
  useDeleteCommentMutation,
} = feedApi;
