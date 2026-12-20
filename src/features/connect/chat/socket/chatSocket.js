import { io } from "socket.io-client";

import { CHAT_SOCKET_EVENTS } from "../constants/chat.constants";

// ==================== Socket Server URL ====================

const SOCKET_URL = new URL(
  import.meta.env.VITE_SOCKET_URL || import.meta.env.VITE_API_URL || "/api",

  window.location.origin,
).origin;

// ==================== Create Socket Instance ====================

export const chatSocket = io(SOCKET_URL, {
  autoConnect: false,

  withCredentials: true,

  reconnection: true,

  reconnectionAttempts: Infinity,

  reconnectionDelay: 1000,

  reconnectionDelayMax: 5000,

  timeout: 10000,
});

// ==================== Session Ready State ====================

let sessionReady = false;

// ==================== Internal Socket Listeners ====================

chatSocket.on("connect", () => {
  sessionReady = false;
});

chatSocket.on(CHAT_SOCKET_EVENTS.SESSION_READY, () => {
  sessionReady = true;
});

chatSocket.on("disconnect", () => {
  sessionReady = false;
});

chatSocket.on("connect_error", () => {
  sessionReady = false;
});

// ==================== Connect Socket ====================

export const connectChatSocket = () => {
  // Prevent duplicate connection attempts
  if (chatSocket.connected || chatSocket.active) {
    return;
  }

  chatSocket.connect();
};

// ==================== Disconnect Socket ====================

export const disconnectChatSocket = () => {
  sessionReady = false;

  chatSocket.disconnect();
};

// ==================== Session Expiry ====================

chatSocket.on(CHAT_SOCKET_EVENTS.SESSION_EXPIRED, disconnectChatSocket);

// ==================== Session Revocation ====================

chatSocket.on(CHAT_SOCKET_EVENTS.SESSION_REVOKED, disconnectChatSocket);

// ==================== Check Socket Readiness ====================

export const isChatSocketReady = () => {
  return chatSocket.connected && sessionReady;
};
