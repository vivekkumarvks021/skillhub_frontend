import { MessagesSquare } from "lucide-react";

const ChatEmptyState = () => {
  return (
    <div className="flex min-h-0 flex-1 items-center justify-center bg-slate-50/60 px-6 py-10">
      <div className="flex max-w-sm flex-col items-center text-center">
        <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50">
          <MessagesSquare
            className="h-8 w-8 text-indigo-600"
            strokeWidth={1.5}
          />
        </div>

        <h2 className="text-lg font-semibold text-slate-900">
          Select a conversation
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          Choose a conversation from your list or start a new one.
        </p>
      </div>
    </div>
  );
};

export default ChatEmptyState;
