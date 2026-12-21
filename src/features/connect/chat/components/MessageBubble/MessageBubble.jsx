import { Paperclip } from "lucide-react";

import MessageReceiptIndicator from "../MessageReceiptIndicator/MessageReceiptIndicator";

const MessageBubble = ({ message, isGroup = false }) => {
  if (!message) return null;

  // ==================== Derived State ====================

  const isMine = message.isMine === true;

  const isDeleted = message.isDeleted === true;

  const isEdited = Boolean(message.editedAt) && !isDeleted;

  const senderName = message.senderDetails?.name || "Unavailable user";

  const attachments = message.attachments || [];

  const replyPreview = message.replyPreview;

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
              <p className="line-clamp-2 break-words text-xs text-slate-600">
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
    if (isDeleted || !attachments.length) return null;

    return (
      <div className="mt-2 space-y-2">
        {attachments.map((attachment) => (
          <div
            key={attachment._id}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white/80 p-2.5"
          >
            <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-indigo-50">
              <Paperclip className="size-4 text-indigo-600" />
            </div>

            <span className="min-w-0 flex-1 break-all text-xs font-medium text-slate-700">
              {attachment.originalName || "Attachment"}
            </span>
          </div>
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
      <div
        className={`
          min-w-0 max-w-[85%] rounded-2xl px-3.5 py-2.5
          sm:max-w-[75%]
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
              <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-800">
                {message.content}
              </p>
            )}

            {/* Attachments */}
            {renderAttachments()}
          </>
        )}

        {/* Message Metadata */}
        <div className="mt-1.5 flex items-center justify-end gap-1.5 text-[10px] text-slate-500">
          {/* Edited Indicator */}
          {isEdited && <span>Edited</span>}

          {/* Timestamp */}
          <time dateTime={message.createdAt}>{formattedTime}</time>

          {/* Message Receipt Indicator */}
          <MessageReceiptIndicator message={message} isGroup={isGroup} />
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
