import { chatSocket, isChatSocketReady } from "../socket/chatSocket";

// ==================== Default Configuration ====================

const DEFAULT_TIMEOUT_MS = 10000;

// ==================== Create Socket Error ====================

const createSocketError = ({ message, statusCode, code, data }) => {
  const error = new Error(message);

  error.statusCode = statusCode;
  error.status = statusCode;

  error.code = code;

  error.data = {
    ...(data && typeof data === "object" ? data : {}),
    message,
  };

  return error;
};

// ==================== Emit Socket Event ====================

export const emitSocketEvent = async (
  eventName,
  payload = {},
  { timeoutMs = DEFAULT_TIMEOUT_MS } = {},
) => {
  // 1. Validate event name
  if (typeof eventName !== "string" || !eventName.trim()) {
    throw createSocketError({
      message: "Invalid socket event",
      statusCode: 400,
      code: "INVALID_EVENT",
    });
  }

  // 2. Validate timeout
  if (
    !Number.isSafeInteger(timeoutMs) ||
    timeoutMs <= 0 ||
    timeoutMs > 2147483647
  ) {
    throw createSocketError({
      message: "Invalid socket timeout",
      statusCode: 400,
      code: "INVALID_TIMEOUT",
    });
  }

  // 3. Verify socket connection and session readiness
  if (!isChatSocketReady()) {
    throw createSocketError({
      message: "Chat connection is not ready",
      statusCode: 503,
      code: "SOCKET_NOT_READY",
    });
  }

  let response;

  // 4. Emit event and wait for acknowledgement
  try {
    response = await chatSocket
      .timeout(timeoutMs)
      .emitWithAck(eventName, payload);
  } catch {
    const isConnected = isChatSocketReady();

    throw createSocketError({
      message: isConnected
        ? "Server response not received. Please try again."
        : "Chat connection was interrupted",

      statusCode: isConnected ? 504 : 503,

      code: isConnected ? "ACK_TIMEOUT" : "SOCKET_DISCONNECTED",
    });
  }

  // 5. Validate server acknowledgement
  if (!response || typeof response.success !== "boolean") {
    throw createSocketError({
      message: "Invalid server acknowledgement",
      statusCode: 502,
      code: "INVALID_ACKNOWLEDGEMENT",
    });
  }

  // 6. Handle backend errors
  if (!response.success) {
    const statusCode =
      Number.isInteger(response.statusCode) &&
      response.statusCode >= 400 &&
      response.statusCode <= 599
        ? response.statusCode
        : 500;

    throw createSocketError({
      message: response.message || "Socket request failed",

      statusCode,

      code:
        statusCode === 429 ? "RATE_LIMIT_EXCEEDED" : "SOCKET_REQUEST_FAILED",

      data: response.data,
    });
  }

  // 7. Return successful acknowledgement
  return response;
};
