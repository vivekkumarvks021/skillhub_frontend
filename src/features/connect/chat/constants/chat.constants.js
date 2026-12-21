// ==================== Conversation Types ====================

export const CONVERSATION_TYPE = Object.freeze({
  DIRECT: "direct",
  GROUP: "group",
});

// ==================== Group Member Roles ====================

export const CONVERSATION_MEMBER_ROLE = Object.freeze({
  OWNER: "owner",
  ADMIN: "admin",
  MEMBER: "member",
});

// ==================== Message Receipt Status ====================

export const MESSAGE_RECEIPT_STATUS = Object.freeze({
  SENT: "sent",
  DELIVERED: "delivered",
  READ: "read",
});

// ==================== Socket Connection Status ====================

export const SOCKET_CONNECTION_STATUS = Object.freeze({
  DISCONNECTED: "disconnected",
  CONNECTING: "connecting",
  CONNECTED: "connected",
  RECONNECTING: "reconnecting",
  ERROR: "error",
});

// ==================== Chat Filters ====================

export const CHAT_FILTERS = Object.freeze({
  ALL: "all",
  UNREAD: "unread",
  GROUPS: "groups",
  ARCHIVED: "archived",
});

// ==================== Pagination ====================

export const CHAT_PAGINATION = Object.freeze({
  DEFAULT_PAGE: 1,
  CONVERSATIONS_LIMIT: 20,
  MESSAGES_LIMIT: 20,
});

// ==================== Socket Events ====================

export const CHAT_SOCKET_EVENTS = Object.freeze({
  // Session events
  SESSION_READY: "session:ready",
  SESSION_EXPIRED: "session:expired",
  SESSION_REVOKED: "session:revoked",

  // Conversation room events
  CONVERSATION_JOIN: "conversation:join",
  CONVERSATION_LEAVE: "conversation:leave",

  // Conversation management events
  CONVERSATION_CREATED: "conversation:created",
  CONVERSATION_UPDATED: "conversation:updated",
  CONVERSATION_DELETED: "conversation:deleted",
  CONVERSATION_ACCESS_REVOKED: "conversation:access-revoked",

  // Group management events
  MEMBER_ADDED: "conversation:member-added",
  MEMBER_REMOVED: "conversation:member-removed",
  MEMBER_LEFT: "conversation:member-left",
  ROLE_UPDATED: "conversation:role-updated",
  OWNERSHIP_TRANSFERRED: "conversation:ownership-transferred",

  // Message actions
  MESSAGE_SEND: "message:send",
  MESSAGE_EDIT: "message:edit",
  MESSAGE_DELETE: "message:delete",

  // Message notifications
  MESSAGE_CREATED: "message:created",
  MESSAGE_UPDATED: "message:updated",
  MESSAGE_DELETED: "message:deleted",

  // Receipt events
  RECEIPT_UPDATE: "receipt:update",
  RECEIPT_UPDATED: "receipt:updated",
  CONVERSATION_READ: "conversation:read",
  CONVERSATION_UNREAD_CHANGED: "conversation:unread-changed",

  // Typing events
  TYPING_START: "typing:start",
  TYPING_STOP: "typing:stop",
  TYPING_UPDATED: "typing:updated",

  // Presence events
  PRESENCE_GET: "presence:get",
  PRESENCE_UPDATED: "presence:updated",

  // Connection relationship events
  RELATIONSHIP_UPDATED: "connection:relationship-updated",
});

// ==================== Chat Attachment Policy ====================

export const CHAT_ATTACHMENT_POLICY = Object.freeze({
  maxFiles: 5,

  maxFileSize: 10 * 1024 * 1024,

  allowedMimeTypes: Object.freeze([
    "image/jpeg",
    "image/png",
    "image/webp",
    "application/pdf",
  ]),
});
