import { MessageCircle, Plus, Search } from "lucide-react";

function ConversationList({
  conversations = [],
  selectedId,
  search,
  onSearchChange,
  onSelect,
  onNewConversation,
}) {
  return (
    <>
      <div className="border-b border-gray-100 px-4 py-4 sm:px-5">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-md font-bold text-[#29293b]">Inbox</h1>
          <button
            type="button"
            onClick={onNewConversation}
            className="flex h-7 items-center gap-1 rounded-full bg-violet-50 px-3 text-[11px] font-semibold text-violet-700 transition hover:bg-violet-100"
          >
            <Plus size={13} />
            New
          </button>
        </div>

        <label className="relative mt-3 block">
          <Search
            size={13}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search messages"
            aria-label="Search conversations"
            className="h-9 w-full rounded-lg border border-gray-100 bg-white pl-8 pr-3 text-[11px] outline-none transition placeholder:text-gray-400 focus:border-violet-300"
          />
        </label>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        {conversations?.length ? (
          conversations?.map((conversation) => {
            const latestMessage =
              conversation?.messages?.[conversation?.messages?.length - 1];
            const preview =
              conversation?.lastMessage || latestMessage?.text || "Start a conversation";

            return (
              <button
                key={conversation?.id}
                type="button"
                onClick={() => onSelect?.(conversation?.id)}
                aria-current={selectedId === conversation?.id ? "true" : undefined}
                className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-3 text-left transition ${
                  selectedId === conversation?.id
                    ? "bg-[#f3f0ff]"
                    : "hover:bg-gray-50"
                }`}
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold ${conversation?.avatarClass || ""}`}
                >
                  {conversation?.initials || "U"}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate text-[12px] font-semibold text-[#30313a]">
                      {conversation?.name || "User"}
                    </span>
                    <span className="shrink-0 text-[10px] text-gray-400">
                      {conversation?.lastMessageTime ||
                        (latestMessage?.time === "Yesterday"
                          ? "1d"
                          : latestMessage?.time || "")}
                    </span>
                  </span>
                  <span className="mt-1 flex items-center justify-between gap-2">
                    <span className="truncate text-[10px] text-gray-500">
                      {preview}
                    </span>
                    {conversation?.unread > 0 && (
                      <span className="flex h-4 min-w-4 shrink-0 items-center justify-center rounded-full bg-violet-600 px-1 text-[9px] font-semibold text-white">
                        {conversation?.unread}
                      </span>
                    )}
                  </span>
                </span>
              </button>
            );
          })
        ) : (
          <div className="flex flex-col items-center px-4 py-12 text-center">
            <MessageCircle size={24} className="text-gray-300" />
            <p className="mt-2 text-xs font-semibold text-gray-600">
              {search.trim() ? "No conversations found" : "No conversations yet"}
            </p>
            <p className="mt-1 text-[10px] text-gray-400">
              {search.trim()
                ? "Try another name or message."
                : "Start a conversation with someone connected to your courses."}
            </p>
            {!search.trim() && (
              <button
                type="button"
                onClick={onNewConversation}
                className="mt-3 rounded-lg bg-violet-50 px-3 py-2 text-[10px] font-semibold text-violet-700 transition hover:bg-violet-100"
              >
                New message
              </button>
            )}
          </div>
        )}
      </div>
    </>
  );
}

export default ConversationList;
