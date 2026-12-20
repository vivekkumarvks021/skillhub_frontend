import { baseApi } from "@/services/baseApi";

const NETWORK_URL = "/connect/network";

export const NETWORK_TAGS = Object.freeze({
  PEOPLE: "NetworkPeople",
  INVITATIONS: "NetworkInvitations",
  CONNECTIONS: "NetworkConnections",
  MUTUAL: "NetworkMutualConnections",
  BLOCKED: "NetworkBlockedUsers",
});

const connectionTags = [
  NETWORK_TAGS.PEOPLE,
  NETWORK_TAGS.INVITATIONS,
  NETWORK_TAGS.CONNECTIONS,
  NETWORK_TAGS.MUTUAL,
];

const allNetworkTags = [...connectionTags, NETWORK_TAGS.BLOCKED];

const invalidateConnectionTags = (_, error) =>
  !error || error.status === 409 ? connectionTags : [];

const invalidateAllNetworkTags = (_, error) =>
  !error || error.status === 409 ? allNetworkTags : [];

export const networkApi = baseApi
  .enhanceEndpoints({
    addTagTypes: Object.values(NETWORK_TAGS),
  })
  .injectEndpoints({
    endpoints: (builder) => ({
      // ==================== Discover People ====================

      discoverPeople: builder.query({
        query: ({ page = 1, limit = 12, search = "", role = "" } = {}) => ({
          url: `${NETWORK_URL}/people`,
          method: "GET",
          params: {
            page,
            limit,
            ...(search.trim() && {
              search: search.trim(),
            }),
            ...(role && { role }),
          },
        }),
        providesTags: [NETWORK_TAGS.PEOPLE],
      }),

      // ==================== Send Connection Request ====================

      sendConnectionRequest: builder.mutation({
        query: ({ recipientId }) => ({
          url: `${NETWORK_URL}/requests`,
          method: "POST",
          body: {
            recipientId,
          },
        }),
        invalidatesTags: invalidateConnectionTags,
      }),

      // ==================== Received Requests ====================

      getReceivedConnectionRequests: builder.query({
        query: ({ page = 1, limit = 10 } = {}) => ({
          url: `${NETWORK_URL}/requests/received`,
          method: "GET",
          params: {
            page,
            limit,
          },
        }),
        providesTags: [NETWORK_TAGS.INVITATIONS],
      }),

      // ==================== Sent Requests ====================

      getSentConnectionRequests: builder.query({
        query: ({ page = 1, limit = 10 } = {}) => ({
          url: `${NETWORK_URL}/requests/sent`,
          method: "GET",
          params: {
            page,
            limit,
          },
        }),
        providesTags: [NETWORK_TAGS.INVITATIONS],
      }),

      // ==================== Accept Connection Request ====================

      acceptConnectionRequest: builder.mutation({
        query: ({ connectionId, expectedUpdatedAt }) => ({
          url: `${NETWORK_URL}/requests/${connectionId}/accept`,
          method: "PATCH",
          body: {
            expectedUpdatedAt,
          },
        }),
        invalidatesTags: invalidateConnectionTags,
      }),

      // ==================== Reject Connection Request ====================

      rejectConnectionRequest: builder.mutation({
        query: ({ connectionId, expectedUpdatedAt }) => ({
          url: `${NETWORK_URL}/requests/${connectionId}/reject`,
          method: "PATCH",
          body: {
            expectedUpdatedAt,
          },
        }),
        invalidatesTags: invalidateConnectionTags,
      }),

      // ==================== Withdraw Connection Request ====================

      withdrawConnectionRequest: builder.mutation({
        query: ({ connectionId, expectedUpdatedAt }) => ({
          url: `${NETWORK_URL}/requests/${connectionId}/withdraw`,
          method: "PATCH",
          body: {
            expectedUpdatedAt,
          },
        }),
        invalidatesTags: invalidateConnectionTags,
      }),

      // ==================== My Connections ====================

      getMyConnections: builder.query({
        query: ({ page = 1, limit = 10 } = {}) => ({
          url: `${NETWORK_URL}/connections`,
          method: "GET",
          params: {
            page,
            limit,
          },
        }),
        providesTags: [NETWORK_TAGS.CONNECTIONS],
      }),

      // ==================== Remove Connection ====================

      removeConnection: builder.mutation({
        query: ({ connectionId, expectedUpdatedAt }) => ({
          url: `${NETWORK_URL}/connections/${connectionId}`,
          method: "DELETE",
          params: {
            expectedUpdatedAt,
          },
        }),
        invalidatesTags: invalidateConnectionTags,
      }),

      // ==================== Mutual Connections ====================

      getMutualConnections: builder.query({
        query: ({ userId, page = 1, limit = 10 }) => ({
          url: `${NETWORK_URL}/mutual/${userId}`,
          method: "GET",
          params: {
            page,
            limit,
          },
        }),
        providesTags: [NETWORK_TAGS.MUTUAL],
      }),

      // ==================== Block User ====================

      blockUser: builder.mutation({
        query: ({ userId }) => ({
          url: `${NETWORK_URL}/blocks`,
          method: "POST",
          body: {
            userId,
          },
        }),
        invalidatesTags: invalidateAllNetworkTags,
      }),

      // ==================== Unblock User ====================

      unblockUser: builder.mutation({
        query: ({ userId }) => ({
          url: `${NETWORK_URL}/blocks/${userId}`,
          method: "DELETE",
        }),
        invalidatesTags: invalidateAllNetworkTags,
      }),

      // ==================== Get Blocked Users ====================

      getBlockedUsers: builder.query({
        query: ({ page = 1, limit = 10 } = {}) => ({
          url: `${NETWORK_URL}/blocks`,
          method: "GET",
          params: {
            page,
            limit,
          },
        }),
        providesTags: [NETWORK_TAGS.BLOCKED],
      }),
    }),

    overrideExisting: false,
  });

// ==================== Export Hooks ====================

export const {
  useDiscoverPeopleQuery,

  useSendConnectionRequestMutation,

  useGetReceivedConnectionRequestsQuery,
  useGetSentConnectionRequestsQuery,

  useAcceptConnectionRequestMutation,
  useRejectConnectionRequestMutation,
  useWithdrawConnectionRequestMutation,

  useGetMyConnectionsQuery,
  useRemoveConnectionMutation,

  useGetMutualConnectionsQuery,
  useLazyGetMutualConnectionsQuery,

  useBlockUserMutation,
  useUnblockUserMutation,
  useGetBlockedUsersQuery,
} = networkApi;
