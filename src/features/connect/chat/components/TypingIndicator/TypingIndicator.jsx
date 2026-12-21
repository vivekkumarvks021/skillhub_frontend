// ==================== Format Typing Text ====================

const getTypingText = (typingUsers) => {
  const total = typingUsers.length;

  if (!total) return "";

  const names = typingUsers
    .map((user) => user.name?.trim())
    .filter((name) => name && name !== "Someone")
    .map((name) => name.split(/\s+/)[0]);

  // Single typing user
  if (total === 1) {
    return `${names[0] || "Someone"} is typing...`;
  }

  // User names unavailable
  if (!names.length) {
    return `${total} people are typing...`;
  }

  // Two known users
  if (total === 2 && names.length === 2) {
    return `${names[0]} and ${names[1]} are typing...`;
  }

  // Multiple users
  const visibleNames = names.slice(0, 2);

  const remaining = total - visibleNames.length;

  return `${visibleNames.join(", ")} and ${remaining} ${
    remaining === 1 ? "other" : "others"
  } are typing...`;
};

// ==================== Typing Indicator ====================

const TypingIndicator = ({ typingUsers = [] }) => {
  if (!typingUsers.length) {
    return null;
  }

  const typingText = getTypingText(typingUsers);

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex shrink-0 items-center gap-2 bg-slate-50 px-4 py-2"
    >
      {/* Animated Typing Dots */}
      <div
        aria-hidden="true"
        className="flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-2"
      >
        <span
          className="
            size-1.5 rounded-full bg-indigo-500
            motion-safe:animate-bounce
            [animation-delay:0ms]
          "
        />

        <span
          className="
            size-1.5 rounded-full bg-indigo-500
            motion-safe:animate-bounce
            [animation-delay:150ms]
          "
        />

        <span
          className="
            size-1.5 rounded-full bg-indigo-500
            motion-safe:animate-bounce
            [animation-delay:300ms]
          "
        />
      </div>

      {/* Typing Users Text */}
      <p className="min-w-0 truncate text-xs font-medium italic text-slate-500">
        {typingText}
      </p>
    </div>
  );
};

export default TypingIndicator;
