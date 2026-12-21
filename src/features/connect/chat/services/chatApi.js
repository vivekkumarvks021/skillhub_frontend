import { baseApi } from "@/services/baseApi";

import { CHAT_PAGINATION } from "../constants/chat.constants";

const CHAT_URL = "/connect/chat";

// ==================== Cache Tags ====================

export const CHAT_TAGS = Object.freeze({
  CONVERSATIONS: "ChatConversations",
  CONVERSATION: "ChatConversation",
  MEMBERS: "ChatMembers",
  MESSAGES: "ChatMessages",
  RECEIPTS: "ChatReceipts",
  SEARCH: "ChatMessageSearch",
});

// ==================== URL Helpers ====================

const conversationUrl = (conversationId) =>
  `${CHAT_URL}/conversations/${conversationId}`;

const messageUrl = (conversationId, messageId) =>
  `${conversationUrl(conversationId)}/messages/${messageId}`;

// ==================== Tag Helpers ====================

const createTag = (type, id) => ({
  type,
  id: String(id),
});

export const getConversationChangeTags = (conversationId) => [
  CHAT_TAGS.CONVERSATIONS,
  createTag(CHAT_TAGS.CONVERSATION, conversationId),
  createTag(CHAT_TAGS.MEMBERS, conversationId),
];

export const getMessageChangeTags = (conversationId) => [
  CHAT_TAGS.CONVERSATIONS,
  createTag(CHAT_TAGS.MESSAGES, conversationId),
  createTag(CHAT_TAGS.SEARCH, conversationId),
  createTag(CHAT_TAGS.RECEIPTS, conversationId),
];

export const getReceiptChangeTags = (conversationId) => [
  CHAT_TAGS.CONVERSATIONS,
  createTag(CHAT_TAGS.MESSAGES, conversationId),
  createTag(CHAT_TAGS.RECEIPTS, conversationId),
];

export const getConversationAccessTags = (conversationId) => [
  ...getConversationChangeTags(conversationId),
  createTag(CHAT_TAGS.MESSAGES, conversationId),
  createTag(CHAT_TAGS.SEARCH, conversationId),
  createTag(CHAT_TAGS.RECEIPTS, conversationId),
];

const invalidateOnChange = (error, tags) => {
  if (!error || [403, 404, 409].includes(error.status)) {
    return tags;
  }

  return [];
};

// ==================== Chat API ====================

export const chatApi = baseApi
  .enhanceEndpoints({
    addTagTypes: Object.values(CHAT_TAGS),
  })
  .injectEndpoints({
    endpoints: (builder) => ({
      // ==================================================
      // Conversation Management
      // ==================================================

      // ==================== Get My Conversations ====================

      getMyConversations: builder.query({
        query: ({
          page = CHAT_PAGINATION.DEFAULT_PAGE,
          limit = CHAT_PAGINATION.CONVERSATIONS_LIMIT,
          archived = false,
        } = {}) => ({
          url: `${CHAT_URL}/conversations`,
          method: "GET",

          params: {
            page,
            limit,
            archived,
          },
        }),

        providesTags: [CHAT_TAGS.CONVERSATIONS],
      }),

      // ==================== Get Conversation Details ====================

      getConversationDetails: builder.query({
        query: ({ conversationId }) => ({
          url: conversationUrl(conversationId),
          method: "GET",
        }),

        providesTags: (_, __, { conversationId }) => [
          createTag(CHAT_TAGS.CONVERSATION, conversationId),
        ],
      }),

      // ==================== Create Direct Conversation ====================

      createDirectConversation: builder.mutation({
        query: ({ recipientId }) => ({
          url: `${CHAT_URL}/conversations/direct`,
          method: "POST",

          body: {
            recipientId,
          },
        }),

        invalidatesTags: (_, error) =>
          invalidateOnChange(error, [CHAT_TAGS.CONVERSATIONS]),
      }),

      // ==================== Create Group Conversation ====================

      createGroupConversation: builder.mutation({
        query: ({ name, description = "", memberIds }) => ({
          url: `${CHAT_URL}/conversations/group`,
          method: "POST",

          body: {
            name,
            description,
            memberIds,
          },
        }),

        invalidatesTags: (_, error) =>
          invalidateOnChange(error, [CHAT_TAGS.CONVERSATIONS]),
      }),

      // ==================== Update Group Information ====================

      updateGroupInformation: builder.mutation({
        query: ({ conversationId, name, description }) => ({
          url: conversationUrl(conversationId),
          method: "PATCH",

          body: {
            name,
            description,
          },
        }),

        invalidatesTags: (_, error, { conversationId }) =>
          invalidateOnChange(error, getConversationChangeTags(conversationId)),
      }),

      // ==================== Update Conversation Settings ====================

      updateConversationSettings: builder.mutation({
        query: ({ conversationId, isMuted, isArchived }) => ({
          url: `${conversationUrl(conversationId)}/settings`,
          method: "PATCH",

          body: {
            ...(isMuted !== undefined && { isMuted }),
            ...(isArchived !== undefined && { isArchived }),
          },
        }),

        invalidatesTags: (_, error, { conversationId }) =>
          invalidateOnChange(error, [
            CHAT_TAGS.CONVERSATIONS,

            createTag(CHAT_TAGS.CONVERSATION, conversationId),
          ]),
      }),

      // ==================== Delete Group Conversation ====================

      deleteGroupConversation: builder.mutation({
        query: ({ conversationId }) => ({
          url: conversationUrl(conversationId),
          method: "DELETE",
        }),

        invalidatesTags: (_, error, { conversationId }) =>
          invalidateOnChange(error, getConversationAccessTags(conversationId)),
      }),

      // ==================================================
      // Group Membership Management
      // ==================================================

      // ==================== Get Group Members ====================

      getGroupMembers: builder.query({
        query: ({ conversationId }) => ({
          url: `${conversationUrl(conversationId)}/members`,
          method: "GET",
        }),

        providesTags: (_, __, { conversationId }) => [
          createTag(CHAT_TAGS.MEMBERS, conversationId),
        ],
      }),

      // ==================== Add Group Members ====================

      addGroupMembers: builder.mutation({
        query: ({ conversationId, memberIds }) => ({
          url: `${conversationUrl(conversationId)}/members`,
          method: "POST",

          body: {
            memberIds,
          },
        }),

        invalidatesTags: (_, error, { conversationId }) =>
          invalidateOnChange(error, getConversationChangeTags(conversationId)),
      }),

      // ==================== Remove Group Member ====================

      removeGroupMember: builder.mutation({
        query: ({ conversationId, memberId }) => ({
          url: `${conversationUrl(conversationId)}` + `/members/${memberId}`,

          method: "DELETE",
        }),

        invalidatesTags: (_, error, { conversationId }) =>
          invalidateOnChange(error, getConversationChangeTags(conversationId)),
      }),

      // ==================== Update Group Member Role ====================

      updateGroupMemberRole: builder.mutation({
        query: ({ conversationId, memberId, role }) => ({
          url:
            `${conversationUrl(conversationId)}` + `/members/${memberId}/role`,

          method: "PATCH",

          body: {
            role,
          },
        }),

        invalidatesTags: (_, error, { conversationId }) =>
          invalidateOnChange(error, getConversationChangeTags(conversationId)),
      }),

      // ==================== Transfer Group Ownership ====================

      transferGroupOwnership: builder.mutation({
        query: ({ conversationId, memberId }) => ({
          url: `${conversationUrl(conversationId)}/owner`,
          method: "PATCH",

          body: {
            memberId,
          },
        }),

        invalidatesTags: (_, error, { conversationId }) =>
          invalidateOnChange(error, getConversationChangeTags(conversationId)),
      }),

      // ==================== Leave Group ====================

      leaveGroup: builder.mutation({
        query: ({ conversationId }) => ({
          url: `${conversationUrl(conversationId)}/leave`,
          method: "POST",
        }),

        invalidatesTags: (_, error, { conversationId }) =>
          invalidateOnChange(error, getConversationAccessTags(conversationId)),
      }),

      // ==================================================
      // Message Management
      // ==================================================

      // ==================== Get Messages ====================

      getMessages: builder.query({
        query: ({
          conversationId,
          limit = CHAT_PAGINATION.MESSAGES_LIMIT,
          cursor = null,
        }) => ({
          url: `${conversationUrl(conversationId)}/messages`,
          method: "GET",

          params: {
            limit,
            ...(cursor && { cursor }),
          },
        }),

        providesTags: (_, __, { conversationId }) => [
          createTag(CHAT_TAGS.MESSAGES, conversationId),
        ],
      }),

      // ==================== Send Message ====================

      sendMessage: builder.mutation({
        query: ({
          conversationId,
          clientMessageId,
          content = "",
          replyTo = null,
          attachmentIds = [],
        }) => ({
          url: `${conversationUrl(conversationId)}/messages`,
          method: "POST",

          body: {
            clientMessageId,
            content,
            replyTo,
            attachmentIds,
          },
        }),

        invalidatesTags: (_, error, { conversationId }) =>
          invalidateOnChange(error, getMessageChangeTags(conversationId)),
      }),

      // ==================== Edit Message ====================

      editMessage: builder.mutation({
        query: ({ conversationId, messageId, content, expectedUpdatedAt }) => ({
          url: messageUrl(conversationId, messageId),
          method: "PATCH",

          body: {
            content,
            expectedUpdatedAt,
          },
        }),

        invalidatesTags: (_, error, { conversationId }) =>
          invalidateOnChange(error, getMessageChangeTags(conversationId)),
      }),

      // ==================== Delete Message ====================

      deleteMessage: builder.mutation({
        query: ({ conversationId, messageId, expectedUpdatedAt }) => ({
          url: messageUrl(conversationId, messageId),
          method: "DELETE",

          body: {
            expectedUpdatedAt,
          },
        }),

        invalidatesTags: (_, error, { conversationId }) =>
          invalidateOnChange(error, getMessageChangeTags(conversationId)),
      }),

      // ==================== Search Messages ====================

      searchMessages: builder.query({
        query: ({
          conversationId,
          search,
          limit = CHAT_PAGINATION.MESSAGES_LIMIT,
          cursor = null,
        }) => ({
          url: `${conversationUrl(conversationId)}` + "/messages/search",

          method: "GET",

          params: {
            search: search.trim(),
            limit,
            ...(cursor && { cursor }),
          },
        }),

        providesTags: (_, __, { conversationId }) => [
          createTag(CHAT_TAGS.SEARCH, conversationId),
        ],
      }),

      // ==================================================
      // Message Receipt Management
      // ==================================================

      // ==================== Update Message Receipts ====================

      updateMessageReceipts: builder.mutation({
        query: ({ conversationId, messageIds, status }) => ({
          url: `${conversationUrl(conversationId)}/receipts`,
          method: "PATCH",

          body: {
            messageIds,
            status,
          },
        }),

        invalidatesTags: (_, error, { status }) =>
          status === "read"
            ? invalidateOnChange(error, [CHAT_TAGS.CONVERSATIONS])
            : [],
      }),

      // ==================== Mark Conversation As Read ====================

      markConversationAsRead: builder.mutation({
        query: ({ conversationId, upToMessageId }) => ({
          url: `${conversationUrl(conversationId)}/read`,
          method: "PATCH",

          body: {
            upToMessageId,
          },
        }),

        invalidatesTags: (_, error) =>
          invalidateOnChange(error, [CHAT_TAGS.CONVERSATIONS]),
      }),

      // ==================== Get Message Info ====================

      getMessageInfo: builder.query({
        query: ({ conversationId, messageId }) => ({
          url: `${messageUrl(conversationId, messageId)}` + "/receipts",

          method: "GET",
        }),

        providesTags: (_, __, { conversationId, messageId }) => [
          createTag(CHAT_TAGS.RECEIPTS, conversationId),

          createTag(CHAT_TAGS.RECEIPTS, `${conversationId}:${messageId}`),
        ],
      }),

      // ==================================================
      // Attachment Management
      // ==================================================

      // ==================== Get Pending Message Deliveries ====================

      getPendingMessageDeliveries: builder.query({
        query: ({ limit = 50, cursor = null } = {}) => ({
          url: "/connect/chat/receipts/pending",

          method: "GET",

          params: {
            limit,

            ...(cursor && { cursor }),
          },
        }),

        keepUnusedDataFor: 0,
      }),

      // ==================== Upload Message Attachment ====================

      uploadMessageAttachment: builder.mutation({
        query: ({ conversationId, file }) => {
          const formData = new FormData();

          formData.append("file", file);

          return {
            url: `/connect/chat/conversations/${conversationId}/attachments`,

            method: "POST",

            body: formData,
          };
        },
      }),
    }),

    overrideExisting: false,
  });

// ==================== Attachment Download URL ====================

export const getAttachmentDownloadUrl = (conversationId, attachmentId) => {
  const apiUrl = import.meta.env.VITE_API_URL.replace(/\/+$/, "");

  return (
    `${apiUrl}${conversationUrl(conversationId)}` +
    `/attachments/${attachmentId}/download`
  );
};

// ==================== Export Hooks ====================

export const {
  // Conversation management
  useGetMyConversationsQuery,
  useGetConversationDetailsQuery,
  useCreateDirectConversationMutation,
  useCreateGroupConversationMutation,
  useUpdateGroupInformationMutation,
  useUpdateConversationSettingsMutation,
  useDeleteGroupConversationMutation,

  // Group membership management
  useGetGroupMembersQuery,
  useAddGroupMembersMutation,
  useRemoveGroupMemberMutation,
  useUpdateGroupMemberRoleMutation,
  useTransferGroupOwnershipMutation,
  useLeaveGroupMutation,

  // Message management
  useGetMessagesQuery,
  useLazyGetMessagesQuery,
  useSendMessageMutation,
  useEditMessageMutation,
  useDeleteMessageMutation,
  useSearchMessagesQuery,
  useLazySearchMessagesQuery,

  // Receipt management
  useUpdateMessageReceiptsMutation,
  useMarkConversationAsReadMutation,
  useGetMessageInfoQuery,
  useLazyGetMessageInfoQuery,

  // Attachment management
  useUploadMessageAttachmentMutation,

  useGetPendingMessageDeliveriesQuery,
  useLazyGetPendingMessageDeliveriesQuery,
} = chatApi;
