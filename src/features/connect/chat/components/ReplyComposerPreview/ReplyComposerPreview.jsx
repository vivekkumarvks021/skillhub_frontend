import { Paperclip, X } from "lucide-react";

import { Button } from "@/components/ui/button";

// ==================== Reply Composer Preview ====================

const ReplyComposerPreview = ({ message, onCancel, disabled = false }) => {
  if (!message) return null;

  // ==================== Derived State ====================

  const senderName = message.isMine
    ? "You"
    : message.senderDetails?.name || "Unavailable user";

  const isDeleted = message.isDeleted === true;

  const attachmentCount = Array.isArray(message.attachments)
    ? message.attachments.length
    : 0;

  // ==================== UI ====================

  return (
    <div className="mb-3 flex items-center gap-3 rounded-lg border-l-4 border-indigo-500 bg-indigo-50 px-3 py-2.5">
      {/* Reply Information */}
      <div className="min-w-0 flex-1">
        {/* Sender Name */}
        <p className="mb-1 truncate text-xs font-semibold text-indigo-700">
          Replying to {senderName}
        </p>

        {/* Original Message Preview */}
        {isDeleted ? (
          <p className="text-xs italic text-slate-500">
            This message was deleted
          </p>
        ) : (
          <div className="space-y-1">
            {/* Message Content */}
            {message.content && (
              <p className="line-clamp-2 wrap-break-word text-xs leading-relaxed text-slate-600">
                {message.content}
              </p>
            )}

            {/* Attachment Information */}
            {attachmentCount > 0 && (
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <Paperclip className="size-3.5 shrink-0" />

                <span>
                  {attachmentCount}{" "}
                  {attachmentCount === 1 ? "attachment" : "attachments"}
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Cancel Reply Button */}
      <Button
        type="button"
        variant="ghost"
        size="icon"
        disabled={disabled}
        onClick={onCancel}
        title="Cancel reply"
        aria-label="Cancel reply"
        className="size-8 shrink-0 rounded-md text-slate-500 hover:bg-indigo-100 hover:text-slate-800"
      >
        <X className="size-4" />
      </Button>
    </div>
  );
};

export default ReplyComposerPreview;
