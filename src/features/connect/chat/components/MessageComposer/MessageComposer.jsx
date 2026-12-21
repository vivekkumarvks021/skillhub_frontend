import { useState, useRef, useLayoutEffect } from "react";

import { Send, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";

const MessageComposer = ({
  onSend,
  disabled = false,
  disabledReason = "",

  // Typing callbacks
  onTypingChange,
  onStopTyping,
}) => {
  // ==================== Local State ====================

  const [content, setContent] = useState("");

  const [isSending, setIsSending] = useState(false);

  const [actionError, setActionError] = useState("");

  // ==================== References ====================

  const textareaRef = useRef(null);

  const sendingRef = useRef(false);

  // ==================== Derived State ====================

  const isInputDisabled = disabled || isSending || typeof onSend !== "function";

  const canSend = content.trim().length > 0 && !isInputDisabled;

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

    // Notify typing hook
    onTypingChange?.(nextContent);

    if (actionError) {
      setActionError("");
    }
  };

  // ==================== Handle Input Blur ====================

  const handleBlur = () => {
    onStopTyping?.();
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

      await onSend(messageContent);

      // Clear input only after successful send
      setContent("");
    } catch (error) {
      // Preserve message content if send fails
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

      {/* Message Form */}
      <form onSubmit={handleSubmit} className="flex items-end gap-3">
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
          {isSending ? (
            <Loader2 className="size-5 animate-spin" />
          ) : (
            <Send className="size-5" />
          )}
        </Button>
      </form>

      {/* Keyboard Instructions */}
      <p className="mt-2 hidden text-[11px] text-slate-400 md:block">
        Enter to send · Shift + Enter for new line
      </p>
    </div>
  );
};

export default MessageComposer;
