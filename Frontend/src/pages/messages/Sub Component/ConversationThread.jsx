import { useState } from "react";
import {
  ArrowLeft,
  ArrowUp,
  MoreHorizontal,
  Paperclip,
  Smile,
} from "lucide-react";

function ConversationThread({ conversation, onSendMessage, onBack }) {
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const messages = conversation?.messages || [];

  const handleSubmit = async (event) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text || sending) return;

    setSending(true);
    setSendError("");

    try {
      await onSendMessage(text);
      setDraft("");
    } catch (error) {
      setSendError(error?.message || "Unable to send message.");
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <header className="flex h-[68px] shrink-0 items-center justify-between border-b border-gray-100 px-4 sm:px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to inbox"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 lg:hidden"
          >
            <ArrowLeft size={17} />
          </button>
          <span
            className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold ${conversation?.avatarClass || ""}`}
          >
            {conversation?.initials}
            {conversation?.online && (
              <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
            )}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-[12px] font-semibold text-[#30313a]">
              {conversation?.name || "User"}
            </span>
            <span className="mt-0.5 block truncate text-[10px] text-gray-400">
              {conversation?.online ? (
                <span className="font-medium text-emerald-600">
                  Online · {conversation?.role || "User"}
                </span>
              ) : (
                `${conversation?.lastActive || "Offline"} · ${conversation?.role || "User"}`
              )}
            </span>
          </span>
        </div>
        <button
          type="button"
          aria-label="More conversation options"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition hover:bg-gray-50 hover:text-gray-700"
        >
          <MoreHorizontal size={18} />
        </button>
      </header>

      <div
        aria-live="polite"
        className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto bg-white px-4 py-4 sm:px-6"
      >
        <div className="mb-1 flex justify-center">
          <span className="rounded-full bg-gray-50 px-3 py-1 text-[11px] font-medium text-gray-400">
            Today
          </span>
        </div>
        {messages.length ? (
          messages.map((message) => (
            <div
              key={message?.id}
              className={`flex ${message?.sender === "me" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-3 py-2.5 sm:max-w-[70%] ${
                  message?.sender === "me"
                    ? "rounded-br-md bg-[#6955e8] text-white"
                    : "rounded-bl-md bg-[#f5f6fa] text-[#3e404a]"
                }`}
              >
                <p className="whitespace-pre-wrap break-words text-[12px] leading-[1.55]">
                  {message?.text || ""}
                </p>
                <p
                  className={`mt-1 text-right text-[10px] ${
                    message?.sender === "me" ? "text-violet-100" : "text-gray-400"
                  }`}
                >
                  {message?.time || ""}
                  {message?.sender === "me" ? " · ✓" : ""}
                </p>
              </div>
            </div>
          ))
        ) : (
          <div className="flex flex-1 items-center justify-center text-center">
            <p className="max-w-xs text-xs leading-5 text-gray-400">
              This is the start of your conversation with {conversation?.name || "User"}.
              Send a message to say hello.
            </p>
          </div>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="shrink-0 border-t border-gray-100 bg-white px-3 pb-3 pt-2.5 sm:px-5"
      >
        <div className="flex items-end gap-2 rounded-xl bg-[#f6f6fa] p-1.5 pl-3">
          <textarea
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            disabled={sending}
            onKeyDown={(event) => {
              if (!sending && event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                event.currentTarget.form?.requestSubmit();
              }
            }}
            rows={1}
            placeholder="Write a message..."
            aria-label="Write a message"
            className="max-h-24 min-h-8 flex-1 resize-y bg-transparent py-2 text-[12px] text-gray-700 outline-none placeholder:text-gray-400"
          />
          <button
            type="button"
            onClick={() => setDraft((current) => `${current}${current ? " " : ""}😊`)}
            aria-label="Add a smile emoji"
            className="mb-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-gray-400 transition hover:bg-white hover:text-violet-600"
          >
            <Smile size={16} />
          </button>
          <button
            type="button"
            disabled
            title="Attachments are not available yet"
            aria-label="Attachments are not available yet"
            className="mb-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-gray-300"
          >
            <Paperclip size={15} />
          </button>
          <button
            type="submit"
            disabled={!draft.trim() || sending}
            aria-label="Send message"
            className="mb-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#6955e8] text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ArrowUp size={18} strokeWidth={2.5} />
          </button>
        </div>
        {sendError && (
          <p role="alert" className="mt-1.5 px-1 text-[10px] text-red-600">
            {sendError}
          </p>
        )}
      </form>
    </>
  );
}

export default ConversationThread;
