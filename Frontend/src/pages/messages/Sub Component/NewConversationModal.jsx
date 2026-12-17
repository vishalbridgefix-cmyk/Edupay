import { X } from "lucide-react";

function NewConversationModal({
  contacts = [],
  onClose,
  onSelectContact,
}) {
  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/30 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-conversation-title"
        className="w-full max-w-sm rounded-2xl bg-white p-4 shadow-xl"
      >
        <header className="flex items-center justify-between border-b border-gray-100 pb-3">
          <div>
            <h2
              id="new-conversation-title"
              className="text-sm font-bold text-[#30313a]"
            >
              New message
            </h2>
            <p className="mt-1 text-[10px] text-gray-400">
              Choose someone to start a conversation.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close new message dialog"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100"
          >
            <X size={16} />
          </button>
        </header>

        <div className="mt-2 max-h-72 overflow-y-auto">
          {contacts?.length ? (
            contacts?.map((contact) => (
              <button
                key={contact?.id}
                type="button"
                onClick={() => onSelectContact?.(contact)}
                className="flex w-full items-center gap-3 rounded-xl px-2 py-3 text-left transition hover:bg-gray-50"
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold ${contact?.avatarClass || ""}`}
                >
                  {contact?.initials || "U"}
                </span>
                <span>
                  <span className="block text-[12px] font-semibold text-gray-700">
                    {contact?.name || "User"}
                  </span>
                  <span className="mt-0.5 block text-[11px] text-gray-400">
                    {contact?.role || "User"}
                  </span>
                </span>
              </button>
            ))
          ) : (
            <p className="px-3 py-8 text-center text-xs leading-5 text-gray-500">
              No eligible contacts yet. Messaging is available with learners and
              instructors connected through course enrollment.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

export default NewConversationModal;
