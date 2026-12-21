import { useState, useRef, useLayoutEffect, useEffect } from "react";

import { Send, Loader2, Paperclip, X, FileText } from "lucide-react";

import { Button } from "@/components/ui/button";

// ==================== Helpers ====================

const formatFileSize = (bytes) => {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const getFileKey = (file) => `${file.name}:${file.size}:${file.lastModified}`;

// ==================== Attachment Preview ====================

const AttachmentPreview = ({ file, onRemove, disabled }) => {
  const [previewUrl, setPreviewUrl] = useState("");

  const isImage = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
  ].includes(file.type);

  useEffect(() => {
    if (!isImage) return;

    const url = URL.createObjectURL(file);

    setPreviewUrl(url);

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [file, isImage]);

  return (
    <div className="flex min-w-0 items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 p-2.5">
      {/* File Preview */}
      <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-md bg-indigo-50">
        {isImage && previewUrl ? (
          <img
            src={previewUrl}
            alt={file.name}
            className="size-full object-cover"
          />
        ) : (
          <FileText className="size-5 text-indigo-600" />
        )}
      </div>

      {/* File Information */}
      <div className="min-w-0 flex-1">
        <p
          className="truncate text-xs font-medium text-slate-800"
          title={file.name}
        >
          {file.name}
        </p>

        <p className="mt-1 text-[11px] text-slate-500">
          {formatFileSize(file.size)}
        </p>
      </div>

      {/* Remove Attachment */}
      <Button
        type="button"
        variant="ghost"
        size="icon"
        disabled={disabled}
        onClick={onRemove}
        aria-label={`Remove ${file.name}`}
        className="size-7 shrink-0 text-slate-500 hover:text-red-600"
      >
        <X className="size-4" />
      </Button>
    </div>
  );
};

// ==================== Message Composer ====================

const MessageComposer = ({
  onSend,
  disabled = false,
  disabledReason = "",

  // Typing callbacks
  onTypingChange,
  onStopTyping,

  // Attachment configuration
  attachmentPolicy = null,

  // Attachment send callback
  onSendWithAttachments,

  // NEW: Attachment upload state
  isUploading = false,
  uploadProgress = null,
}) => {
  // ==================== Local State ====================

  const [content, setContent] = useState("");

  const [attachments, setAttachments] = useState([]);

  const [isSending, setIsSending] = useState(false);

  const [actionError, setActionError] = useState("");

  // ==================== References ====================

  const textareaRef = useRef(null);

  const fileInputRef = useRef(null);

  const sendingRef = useRef(false);

  // ==================== Derived State ====================

  const isInputDisabled =
    disabled || isSending || isUploading || typeof onSend !== "function";

  // NEW: Upload progress state
  const showUploadProgress = isUploading && uploadProgress?.total > 0;

  const uploadPercentage = Math.min(
    100,
    Math.max(0, Number(uploadProgress?.percentage) || 0),
  );

  const isAttachmentEnabled =
    typeof onSendWithAttachments === "function" &&
    Number.isSafeInteger(attachmentPolicy?.maxFiles) &&
    attachmentPolicy.maxFiles > 0 &&
    Number.isFinite(attachmentPolicy?.maxFileSize) &&
    attachmentPolicy.maxFileSize > 0 &&
    Array.isArray(attachmentPolicy?.allowedMimeTypes) &&
    attachmentPolicy.allowedMimeTypes.length > 0;

  const hasAttachments = attachments.length > 0;

  const canSend =
    !isInputDisabled &&
    (content.trim().length > 0 || hasAttachments) &&
    (!hasAttachments || isAttachmentEnabled);

  const canAttach =
    isAttachmentEnabled &&
    !isInputDisabled &&
    attachments.length < attachmentPolicy.maxFiles;

  // ==================== Auto Resize Textarea ====================

  useLayoutEffect(() => {
    const textarea = textareaRef.current;

    if (!textarea) return;

    textarea.style.height = "auto";

    textarea.style.height = `${Math.min(textarea.scrollHeight, 128)}px`;
  }, [content]);

  // ==================== Handle Input ====================

  const handleChange = (event) => {
    const nextContent = event.target.value;

    setContent(nextContent);

    onTypingChange?.(nextContent);

    if (actionError) {
      setActionError("");
    }
  };

  // ==================== Handle Input Blur ====================

  const handleBlur = () => {
    onStopTyping?.();
  };

  // ==================== Select Attachment ====================

  const handleSelectAttachments = (event) => {
    const files = Array.from(event.target.files || []);

    // Allow same file to be selected again after removal
    event.target.value = "";

    if (!canAttach || !files.length) return;

    setActionError("");

    const { maxFiles, maxFileSize, allowedMimeTypes } = attachmentPolicy;

    const selectedFiles = [...attachments];

    const existingKeys = new Set(attachments.map(getFileKey));

    for (const file of files) {
      const fileKey = getFileKey(file);

      // Prevent duplicate selection
      if (existingKeys.has(fileKey)) {
        continue;
      }

      // Validate file count
      if (selectedFiles.length >= maxFiles) {
        setActionError(`You can attach up to ${maxFiles} files.`);

        return;
      }

      // Validate empty file
      if (!file.size) {
        setActionError(`${file.name} is empty.`);

        return;
      }

      // Validate file size
      if (file.size > maxFileSize) {
        setActionError(
          `${file.name} exceeds the maximum file size of ${formatFileSize(
            maxFileSize,
          )}.`,
        );

        return;
      }

      // Validate file type
      const isAllowedType = allowedMimeTypes.some((mimeType) => {
        if (mimeType.endsWith("/*")) {
          return file.type.startsWith(mimeType.slice(0, -1));
        }

        return mimeType === file.type;
      });

      if (!isAllowedType) {
        setActionError(`Unsupported file type: ${file.name}`);

        return;
      }

      selectedFiles.push(file);

      existingKeys.add(fileKey);
    }

    setAttachments(selectedFiles);
  };

  // ==================== Remove Attachment ====================

  const handleRemoveAttachment = (fileKey) => {
    if (isInputDisabled) return;

    setAttachments((previous) =>
      previous.filter((file) => getFileKey(file) !== fileKey),
    );

    setActionError("");
  };

  // ==================== Send Message ====================

  const handleSendMessage = async () => {
    if (!canSend || sendingRef.current) return;

    const messageContent = content.trim();

    sendingRef.current = true;

    setIsSending(true);

    setActionError("");

    try {
      // Stop typing before sending message
      onStopTyping?.();

      if (hasAttachments) {
        // Send text with attachments
        await onSendWithAttachments(messageContent, [...attachments]);
      } else {
        // Preserve existing text message flow
        await onSend(messageContent);
      }

      // Clear composer after successful send
      setContent("");

      setAttachments([]);
    } catch (error) {
      // Preserve text and selected files on failure
      setActionError(
        error?.data?.message ||
          error?.message ||
          "Unable to send message. Please try again.",
      );
    } finally {
      sendingRef.current = false;

      setIsSending(false);
    }
  };

  // ==================== Form Submit ====================

  const handleSubmit = (event) => {
    event.preventDefault();

    handleSendMessage();
  };

  // ==================== Keyboard Handler ====================

  const handleKeyDown = (event) => {
    // Avoid sending while composing characters using IME
    if (event.nativeEvent.isComposing || event.keyCode === 229) {
      return;
    }

    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();

      handleSendMessage();
    }
  };

  // ==================== UI ====================

  return (
    <div className="shrink-0 border-t border-slate-200 bg-white p-3 md:p-4">
      {/* Disabled Reason */}
      {disabled && disabledReason && (
        <p className="mb-2 text-xs text-slate-500">{disabledReason}</p>
      )}

      {/* Action Error */}
      {actionError && (
        <div
          role="alert"
          className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2"
        >
          <p className="text-xs text-red-600">{actionError}</p>
        </div>
      )}

      {/* Selected Attachments */}
      {hasAttachments && (
        <div className="mb-3 grid max-h-44 grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2">
          {attachments.map((file) => (
            <AttachmentPreview
              key={getFileKey(file)}
              file={file}
              disabled={isInputDisabled}
              onRemove={() => handleRemoveAttachment(getFileKey(file))}
            />
          ))}
        </div>
      )}

      {/* ==================== Attachment Upload Progress ==================== */}

      {showUploadProgress && (
        <div className="mb-3 space-y-2 rounded-lg border border-indigo-100 bg-indigo-50/50 p-3">
          {/* Upload Status */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Loader2 className="size-4 animate-spin text-indigo-600" />

              <p role="status" className="text-xs font-medium text-slate-700">
                Uploading attachments...
              </p>
            </div>

            {/* Upload Percentage */}
            <span className="text-xs font-semibold text-indigo-600">
              {uploadPercentage}%
            </span>
          </div>

          {/* Progress Bar */}
          <div
            role="progressbar"
            aria-label="Attachment upload progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={uploadPercentage}
            className="h-1.5 overflow-hidden rounded-full bg-indigo-100"
          >
            <div
              className="h-full rounded-full bg-indigo-600 transition-all duration-300"
              style={{
                width: `${uploadPercentage}%`,
              }}
            />
          </div>

          {/* Completed Files Count */}
          <p className="text-[11px] text-slate-500">
            {uploadProgress.completed} of {uploadProgress.total} files uploaded
          </p>
        </div>
      )}

      {/* Sending Message Status */}
      {isSending && !isUploading && hasAttachments && (
        <p role="status" className="mb-2 text-xs text-slate-500">
          Sending message...
        </p>
      )}

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        hidden
        disabled={!canAttach}
        accept={attachmentPolicy?.allowedMimeTypes?.join(",") || undefined}
        onChange={handleSelectAttachments}
      />

      {/* Message Form */}
      <form onSubmit={handleSubmit} className="flex items-end gap-2">
        {/* Attachment Button */}
        <Button
          type="button"
          variant="outline"
          size="icon"
          title="Attach files"
          aria-label="Attach files"
          disabled={!canAttach}
          onClick={() => fileInputRef.current?.click()}
          className="size-11 shrink-0 rounded-xl text-slate-500 hover:text-indigo-600"
        >
          <Paperclip className="size-5" />
        </Button>

        {/* Message Input */}
        <div className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 transition-colors focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-100">
          <textarea
            ref={textareaRef}
            value={content}
            rows={1}
            aria-label="Message"
            placeholder="Write a message..."
            disabled={isInputDisabled}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            onBlur={handleBlur}
            className="
              block min-h-11 max-h-32 w-full
              resize-none overflow-y-auto
              bg-transparent px-4 py-3
              text-sm leading-5 text-slate-800
              outline-none
              placeholder:text-slate-400
              disabled:cursor-not-allowed
              disabled:opacity-60
            "
          />
        </div>

        {/* Send Button */}
        <Button
          type="submit"
          size="icon"
          title="Send message"
          aria-label="Send message"
          disabled={!canSend}
          className="
            size-11 shrink-0 rounded-xl
            bg-indigo-600 text-white
            hover:bg-indigo-700
            disabled:opacity-50
          "
        >
          {isSending || isUploading ? (
            <Loader2 className="size-5 animate-spin" />
          ) : (
            <Send className="size-5" />
          )}
        </Button>
      </form>

      {/* Keyboard Instructions */}
      <div className="mt-2 flex items-center justify-between">
        <p className="hidden text-[11px] text-slate-400 md:block">
          Enter to send · Shift + Enter for new line
        </p>

        {hasAttachments && (
          <p className="text-[11px] text-slate-500">
            {attachments.length} file(s) selected
          </p>
        )}
      </div>
    </div>
  );
};

export default MessageComposer;
