import { Check, CheckCheck } from "lucide-react";

import { MESSAGE_RECEIPT_STATUS } from "../../constants/chat.constants";

const MessageReceiptIndicator = ({ message, isGroup = false }) => {
  // ==================== Validate Message ====================

  if (
    !message ||
    message.isMine !== true ||
    message.isDeleted ||
    !message.receiptSummary
  ) {
    return null;
  }

  const {
    status,
    totalRecipients = 0,
    deliveredCount = 0,
    readCount = 0,
  } = message.receiptSummary;

  // ==================== Receipt Configuration ====================

  const getReceiptConfig = () => {
    switch (status) {
      case MESSAGE_RECEIPT_STATUS.SENT:
        return {
          Icon: Check,
          label: "Sent",
          className: "text-slate-500",
        };

      case MESSAGE_RECEIPT_STATUS.DELIVERED:
        return {
          Icon: CheckCheck,
          label: "Delivered",
          className: "text-slate-500",
        };

      case MESSAGE_RECEIPT_STATUS.READ:
        return {
          Icon: CheckCheck,
          label: "Read",
          className: "text-blue-600",
        };

      default:
        return null;
    }
  };

  const config = getReceiptConfig();

  if (!config) return null;

  const { Icon, label, className } = config;

  // ==================== Receipt Tooltip ====================

  const tooltip = isGroup
    ? `${label} | Delivered: ${deliveredCount}/${totalRecipients} | Read: ${readCount}/${totalRecipients}`
    : label;

  // ==================== UI ====================

  return (
    <span
      role="img"
      aria-label={tooltip}
      title={tooltip}
      className="inline-flex shrink-0 items-center"
    >
      <Icon aria-hidden="true" className={`size-4 ${className}`} />
    </span>
  );
};

export default MessageReceiptIndicator;
