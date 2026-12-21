import { useState, useRef, useEffect } from "react";

import {
  Paperclip,
  FileText,
  Image as ImageIcon,
  Download,
  Loader2,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import { api } from "@/api/client";

import MessageReceiptIndicator from "../MessageReceiptIndicator/MessageReceiptIndicator";

import MessageActions from "../MessageActions/MessageActions";
import "./MessageBubble.css";

// ==================== Helpers ====================

const formatFileSize = (bytes) => {
  if (!Number.isFinite(bytes) || bytes < 0) {
    return "";
  }

  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

// ==================== Download Error Helper ====================

const getDownloadError = async (error) => {
  const responseData = error?.response?.data;

  // Handle Axios Blob error response
  if (responseData instanceof Blob) {
    try {
      const text = await responseData.text();

      const data = JSON.parse(text);

      if (typeof data?.message === "string") {
        return data.message;
      }
    } catch {
      // Fall back to generic error
    }
  }

  return (
    responseData?.message || error?.message || "Unable to download attachment"
  );
};

// ==================== Message Attachment Card ====================

const MessageAttachmentCard = ({ attachment, conversationId }) => {
  // ==================== Local State ====================

  const [isDownloading, setIsDownloading] = useState(false);

  const [downloadError, setDownloadError] = useState("");

  const activeDownloadRef = useRef(null);

  // ==================== Derived State ====================

  const isImage = attachment.mimeType?.startsWith("image/");

  const isPdf = attachment.mimeType === "application/pdf";

  const Icon = isImage ? ImageIcon : FileText;

  const attachmentName = attachment.originalName || "Attachment";

  const fileSize = formatFileSize(attachment.size);

  const fileType = isImage ? "Image" : isPdf ? "PDF document" : "File";

  // ==================== Cleanup ====================

  useEffect(() => {
    return () => {
      const controller = activeDownloadRef.current;

      activeDownloadRef.current = null;

      controller?.abort();
    };
  }, []);

  // ==================== Download Attachment ====================

  const handleDownload = async () => {
    if (activeDownloadRef.current) {
      return;
    }

    // 1. Validate attachment information
    if (
      !/^[a-fA-F0-9]{24}$/.test(String(conversationId || "")) ||
      !/^[a-fA-F0-9]{24}$/.test(String(attachment._id || ""))
    ) {
      setDownloadError("Invalid attachment information");

      return;
    }

    // 2. Create abort controller
    const controller = new AbortController();

    activeDownloadRef.current = controller;

    setIsDownloading(true);

    setDownloadError("");

    try {
      // 3. Download attachment through authenticated API
      const response = await api.get(
        `/connect/chat/conversations/${conversationId}/attachments/${attachment._id}/download`,
        {
          responseType: "blob",

          withCredentials: true,

          signal: controller.signal,
        },
      );

      if (
        controller.signal.aborted ||
        activeDownloadRef.current !== controller
      ) {
        return;
      }

      // 4. Create temporary download URL
      const objectUrl = URL.createObjectURL(response.data);

      // 5. Prepare download element
      const link = document.createElement("a");

      link.href = objectUrl;

      link.download =
        attachmentName
          .replace(/[\\/]/g, "_")
          .replace(/[\u0000-\u001F\u007F]/g, "")
          .trim() || "attachment";

      try {
        document.body.appendChild(link);

        // 6. Trigger browser download
        link.click();
      } finally {
        // 7. Remove temporary download element
        link.remove();

        setTimeout(() => {
          URL.revokeObjectURL(objectUrl);
        }, 1000);
      }
    } catch (error) {
      if (
        controller.signal.aborted ||
        activeDownloadRef.current !== controller
      ) {
        return;
      }

      const message = await getDownloadError(error);

      if (activeDownloadRef.current === controller) {
        setDownloadError(message);
      }
    } finally {
      if (activeDownloadRef.current === controller) {
        activeDownloadRef.current = null;

        setIsDownloading(false);
      }
    }
  };

  // ==================== Attachment Card UI ====================

  return (
    <div className="rounded-xl border border-slate-200 bg-white/90 p-2.5">
      <div className="flex min-w-0 items-center gap-3">
        {/* File Icon */}
        <div
          className={`
            flex size-11 shrink-0 items-center
            justify-center rounded-lg
            ${isPdf ? "bg-red-50 text-red-600" : "bg-indigo-50 text-indigo-600"}
          `}
        >
          <Icon className="size-5" />
        </div>

        {/* File Information */}
        <div className="min-w-0 flex-1">
          <p
            title={attachmentName}
            className="truncate text-xs font-semibold text-slate-800"
          >
            {attachmentName}
          </p>

          <p className="mt-1 text-[11px] text-slate-500">
            {fileType}

            {fileSize && ` · ${fileSize}`}
          </p>
        </div>

        {/* Download Button */}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          disabled={isDownloading}
          onClick={handleDownload}
          title="Download attachment"
          aria-label={`Download ${attachmentName}`}
          className="size-8 shrink-0 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600"
        >
          {isDownloading ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Download className="size-4" />
          )}
        </Button>
      </div>

      {/* Download Error */}
      {downloadError && (
        <p
          role="alert"
          className="mt-2 wrap-break-word text-[11px] text-red-600"
        >
          {downloadError}
        </p>
      )}
    </div>
  );
};

// ==================== Message Bubble ====================

const MessageBubble = ({
  message,
  isGroup = false,

  // Message action callbacks
  onReply,
  onEdit,
  onDelete,

  // Message action permissions
  canReply = false,
  canEdit = false,
  canDelete = false,

  // Disable while a message mutation is in progress
  actionsDisabled = false,
}) => {
  if (!message) return null;

  // ==================== Derived State ====================

  const isMine = message.isMine === true;

  const isDeleted = message.isDeleted === true;

  const isEdited = Boolean(message.editedAt) && !isDeleted;

  const senderName = message.senderDetails?.name || "Unavailable user";

  const attachments = Array.isArray(message.attachments)
    ? message.attachments
    : [];

  const replyPreview = message.replyPreview;

  const conversationId = message.conversation;

  // ==================== Format Time ====================

  const formattedTime = new Date(message.createdAt).toLocaleTimeString(
    "en-IN",
    {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    },
  );

  // ==================== Reply Preview ====================

  const renderReplyPreview = () => {
    if (!replyPreview || isDeleted) return null;

    if (replyPreview.unavailable) {
      return (
        <div className="mb-2 rounded-md border-l-2 border-slate-400 bg-slate-100 p-2">
          <p className="text-xs italic text-slate-500">
            Original message unavailable
          </p>
        </div>
      );
    }

    return (
      <div className="mb-2 rounded-md border-l-2 border-indigo-500 bg-white/60 px-3 py-2">
        <p className="mb-1 truncate text-xs font-semibold text-indigo-600">
          {replyPreview.sender?.name || "Unavailable user"}
        </p>

        {replyPreview.isDeleted ? (
          <p className="text-xs italic text-slate-500">
            This message was deleted
          </p>
        ) : (
          <div className="space-y-1">
            {replyPreview.content && (
              <p className="line-clamp-2 wrap-break-word text-xs text-slate-600">
                {replyPreview.content}
              </p>
            )}

            {replyPreview.attachmentCount > 0 && (
              <div className="flex items-center gap-1 text-xs text-slate-500">
                <Paperclip className="size-3" />
                {replyPreview.attachmentCount} attachment(s)
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  // ==================== Attachment UI ====================

  const renderAttachments = () => {
    if (isDeleted || !attachments.length) {
      return null;
    }

    return (
      <div className="mt-2 space-y-2">
        {attachments.map((attachment) => (
          <MessageAttachmentCard
            key={attachment._id}
            attachment={attachment}
            conversationId={conversationId}
          />
        ))}
      </div>
    );
  };

  // ==================== UI ====================

  return (
    <div
      className={`
        flex w-full
        ${isMine ? "justify-end" : "justify-start"}
      `}
    >
      {/* Message Hover Group */}
      <div
        className="
          message-hover-group group/message
          flex w-fit min-w-0 max-w-[85%]
          items-center gap-2
          sm:max-w-[75%]
        "
      >
        {/* Message Bubble Container */}
        <div
          className={`
            min-w-0 max-w-full rounded-2xl px-3.5 py-2.5
            ${!isDeleted && attachments.length > 0 ? "w-[320px]" : ""}
            ${
              isMine
                ? "rounded-br-sm bg-indigo-100"
                : "rounded-bl-sm border border-slate-200 bg-white shadow-sm"
            }
          `}
        >
          {/* Group Sender Name */}
          {isGroup && !isMine && (
            <p className="mb-1.5 truncate text-xs font-semibold text-indigo-600">
              {senderName}
            </p>
          )}

          {/* Reply Preview */}
          {renderReplyPreview()}

          {/* Message Content */}
          {isDeleted ? (
            <p className="text-sm italic text-slate-500">
              This message was deleted
            </p>
          ) : (
            <>
              {message.content && (
                <p className="whitespace-pre-wrap wrap-break-word text-sm leading-relaxed text-slate-800">
                  {message.content}
                </p>
              )}

              {/* Attachments */}
              {renderAttachments()}
            </>
          )}

          {/* Message Metadata */}
          <div className="mt-1.5 flex items-center justify-end gap-1.5 text-[10px] text-slate-500">
            {isEdited && <span>Edited</span>}

            <time dateTime={message.createdAt}>{formattedTime}</time>

            <MessageReceiptIndicator message={message} isGroup={isGroup} />
          </div>
        </div>

        {/* ==================== Message Actions ==================== */}

        <div
          className={`
            message-actions-visibility shrink-0
            ${isMine ? "order-first" : ""}
          `}
        >
          <MessageActions
            message={message}
            canReply={canReply}
            canEdit={canEdit}
            canDelete={canDelete}
            onReply={onReply}
            onEdit={onEdit}
            onDelete={onDelete}
            disabled={actionsDisabled}
          />
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
