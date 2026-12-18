import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { io } from "socket.io-client";
import { MessageCircle } from "lucide-react";

import api from "../../service/api.js";
import ConversationList from "./Sub Component/ConversationList.jsx";
import ConversationThread from "./Sub Component/ConversationThread.jsx";
import NewConversationModal from "./Sub Component/NewConversationModal.jsx";

const getRoleLabel = (role) =>
  role ? `${role[0].toUpperCase()}${role.slice(1)}` : "User";

const getInitials = (name) =>
  String(name || "User")
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

const getAvatarClass = (role) =>
  role === "instructor"
    ? "bg-[#e9e2ff] text-[#7556e8]"
    : "bg-[#ffe8ef] text-[#e45478]";

const formatMessageTime = (value) => {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "";

  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
};

const formatConversationTime = (value) => {
  if (!value) return "";

  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "";

  const elapsedMinutes = Math.floor((Date.now() - date.getTime()) / 60000);
  if (elapsedMinutes < 1) return "Now";
  if (elapsedMinutes < 60) return `${elapsedMinutes}m`;
  if (elapsedMinutes < 1440) return `${Math.floor(elapsedMinutes / 60)}h`;

  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
  }).format(date);
};

const getErrorMessage = (error, fallback) => {
  const message = error?.response?.data?.message || error?.message;
  return Array.isArray(message) ? message.join(", ") : message || fallback;
};

const normalizeContact = (contact) => ({
  id: String(contact?.id || contact?._id || ""),
  name: contact?.name || contact?.fullName || "User",
  role: getRoleLabel(contact?.role),
  initials: getInitials(contact?.name || contact?.fullName),
  avatarClass: getAvatarClass(contact?.role),
  profileImage: contact?.profileImage || contact?.ProfileImage || "",
});

const normalizeConversation = (conversation) => {
  const partner = conversation?.partner || {};
  const partnerRole = partner?.role || "user";
  const partnerName = partner?.name || partner?.fullName || "User";

  return {
    id: String(conversation?.id || conversation?._id || ""),
    partnerId: String(partner?.id || partner?._id || ""),
    name: partnerName,
    role: getRoleLabel(partnerRole),
    initials: getInitials(partnerName),
    avatarClass: getAvatarClass(partnerRole),
    profileImage: partner?.profileImage || partner?.ProfileImage || "",
    online: false,
    lastActive: "Offline",
    unread: Number(conversation?.unreadCount) || 0,
    lastMessage: conversation?.lastMessageText || "",
    lastMessageTime: formatConversationTime(conversation?.lastMessageAt),
    messages: [],
  };
};

const normalizeMessage = (message, currentUserId) => {
  const sender = message?.senderId || message?.sender;
  const senderId =
    typeof sender === "object" && sender !== null ? sender._id : sender;

  return {
    id: String(message?.id || message?._id || ""),
    sender: String(senderId) === String(currentUserId) ? "me" : "them",
    text: message?.text || "",
    time: formatMessageTime(message?.createdAt),
  };
};

function Messages() {
  const { user, token } = useSelector((state) => state?.auth || {});
  const userId = user?._id;
  const sessionMissing = !token || !userId;
  const [contacts, setContacts] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [search, setSearch] = useState("");
  const [showNewConversation, setShowNewConversation] = useState(false);
  const [mobileView, setMobileView] = useState("list");
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [historyError, setHistoryError] = useState("");
  const [socketError, setSocketError] = useState("");

  const socketRef = useRef(null);
  const selectedIdRef = useRef(selectedId);
  const conversationsRef = useRef(conversations);

  useEffect(() => {
    selectedIdRef.current = selectedId;
  }, [selectedId]);

  useEffect(() => {
    conversationsRef.current = conversations;
  }, [conversations]);

  const fetchConversations = useCallback(async () => {
    const response = await api.get("/messages/conversations");
    const records = response?.data?.data;

    if (!Array.isArray(records)) {
      throw new Error("The conversations response was invalid.");
    }

    return records.map(normalizeConversation);
  }, []);

  const fetchMessages = useCallback(
    async (conversationId, signal) => {
      const response = await api.get(
        `/messages/conversations/${conversationId}/messages`,
        { signal },
      );
      const records = response?.data?.data;

      if (!Array.isArray(records)) {
        throw new Error("The message history response was invalid.");
      }

      return records.map((message) => normalizeMessage(message, userId));
    },
    [userId],
  );

  const refreshConversations = useCallback(async () => {
    const refreshedConversations = await fetchConversations();
    setConversations((current) =>
      refreshedConversations.map((conversation) => {
        const existing = current.find((item) => item.id === conversation.id);
        return existing
          ? { ...conversation, messages: existing.messages }
          : conversation;
      }),
    );
  }, [fetchConversations]);

  useEffect(() => {
    if (sessionMissing) return undefined;

    const controller = new AbortController();
    let ignore = false;

    const loadMessagesPage = async () => {
      setLoading(true);
      setPageError("");

      try {
        const [contactsResponse, conversationRecords] = await Promise.all([
          api.get("/messages/contacts", { signal: controller.signal }),
          fetchConversations(),
        ]);
        const contactRecords = contactsResponse?.data?.data;

        if (!Array.isArray(contactRecords)) {
          throw new Error("The contacts response was invalid.");
        }

        if (!ignore) {
          const nextConversations = conversationRecords;
          setContacts(contactRecords.map(normalizeContact));
          setConversations(nextConversations);
          const initialConversationId = nextConversations[0]?.id || "";
          selectedIdRef.current = initialConversationId;
          setSelectedId(initialConversationId);
        }
      } catch (error) {
        if (!ignore && !controller.signal.aborted) {
          setPageError(
            getErrorMessage(error, "Unable to load your messages."),
          );
        }
      } finally {
        if (!ignore && !controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadMessagesPage();

    return () => {
      ignore = true;
      controller.abort();
    };
  }, [fetchConversations, sessionMissing, token, userId]);

  useEffect(() => {
    if (!selectedId) return undefined;

    const controller = new AbortController();

    const loadHistory = async () => {
      try {
        const messages = await fetchMessages(selectedId, controller.signal);
        if (!controller.signal.aborted) {
          setConversations((current) =>
            current.map((conversation) =>
              conversation.id === selectedId
                ? { ...conversation, messages, unread: 0 }
                : conversation,
            ),
          );
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setHistoryError(
            getErrorMessage(error, "Unable to load this conversation."),
          );
        }
      }
    };

    loadHistory();
    return () => controller.abort();
  }, [fetchMessages, selectedId]);

  useEffect(() => {
    if (!token) return undefined;

    const socketUrl = String(
      api.defaults.baseURL || window.location.origin,
    ).replace(/\/api\/?$/, "");
    const socket = io(socketUrl, {
      auth: { token },
      withCredentials: true,
    });
    socketRef.current = socket;

    const handleConnect = () => setSocketError("");
    const handleConnectError = (error) => {
      setSocketError(
        getErrorMessage(error, "Unable to connect to live messaging."),
      );
    };

    const handleNewMessage = (record) => {
      const conversationId = String(record?.conversationId || "");
      const message = normalizeMessage(record, userId);
      const isActiveConversation = selectedIdRef.current === conversationId;
      const conversationExists = conversationsRef.current.some(
        (conversation) => conversation.id === conversationId,
      );

      if (!conversationExists) {
        refreshConversations().catch((error) => {
          setSocketError(
            getErrorMessage(error, "Unable to refresh your inbox."),
          );
        });
        return;
      }

      setConversations((current) => {
        const existing = current.find(
          (conversation) => conversation.id === conversationId,
        );
        if (!existing) return current;

        const hasMessage = existing.messages.some(
          (item) => item.id === message.id,
        );
        const unread =
          message.sender === "them" && !isActiveConversation
            ? existing.unread + 1
            : isActiveConversation
              ? 0
              : existing.unread;

        return [
          {
            ...existing,
            messages: hasMessage
              ? existing.messages
              : [...existing.messages, message],
            lastMessage: message.text,
            lastMessageTime: "Now",
            unread,
          },
          ...current.filter((item) => item.id !== conversationId),
        ];
      });

      if (isActiveConversation && message.sender === "them") {
        fetchMessages(conversationId)
          .then((messages) => {
            setConversations((current) =>
              current.map((conversation) =>
                conversation.id === conversationId
                  ? { ...conversation, messages, unread: 0 }
                  : conversation,
              ),
            );
          })
          .catch((error) => {
            setHistoryError(
              getErrorMessage(error, "Unable to refresh this conversation."),
            );
          });
      }
    };

    socket.on("connect", handleConnect);
    socket.on("connect_error", handleConnectError);
    socket.on("message:new", handleNewMessage);

    return () => {
      socket.off("connect", handleConnect);
      socket.off("connect_error", handleConnectError);
      socket.off("message:new", handleNewMessage);
      socket.disconnect();
      socketRef.current = null;
    };
  }, [fetchMessages, refreshConversations, token, userId]);

  const filteredConversations = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return conversations;

    return conversations.filter(
      (conversation) =>
        conversation?.name?.toLowerCase().includes(query) ||
        conversation?.role?.toLowerCase().includes(query) ||
        conversation?.messages?.some((message) =>
          message?.text?.toLowerCase().includes(query),
        ),
    );
  }, [conversations, search]);

  const selectedConversation = conversations.find(
    (conversation) => conversation.id === selectedId,
  );
  const pageErrorMessage = sessionMissing
    ? "Your login session is unavailable. Please sign in again."
    : pageError;

  const handleSelectConversation = (conversationId) => {
    selectedIdRef.current = conversationId;
    setSelectedId(conversationId);
    setMobileView("thread");
    setHistoryError("");
    setConversations((current) =>
      current.map((conversation) =>
        conversation.id === conversationId
          ? { ...conversation, unread: 0 }
          : conversation,
      ),
    );
  };

  const handleSendMessage = (text) =>
    new Promise((resolve, reject) => {
      const socket = socketRef.current;
      const conversationId = selectedIdRef.current;

      if (!socket?.connected) {
        reject(new Error("Live messaging is not connected. Please try again."));
        return;
      }

      socket.timeout(10000).emit(
        "message:send",
        { conversationId, text },
        (timeoutError, response) => {
          if (timeoutError) {
            reject(new Error("Message sending timed out. Please try again."));
          } else if (!response?.success) {
            reject(new Error(response?.message || "Unable to send message."));
          } else {
            resolve(response.data);
          }
        },
      );
    });

  const handleStartConversation = async (contact) => {
    const existing = conversations.find(
      (conversation) => conversation.partnerId === contact.id,
    );

    try {
      let conversation = existing;

      if (!conversation) {
        const response = await api.post("/messages/conversations", {
          recipientId: contact.id,
        });
        const record = response?.data?.data;

        if (!record) {
          throw new Error("The new conversation response was invalid.");
        }

        conversation = normalizeConversation(record);
        setConversations((current) => [
          conversation,
          ...current.filter((item) => item.id !== conversation.id),
        ]);
      }

      selectedIdRef.current = conversation.id;
      setSelectedId(conversation.id);
      setMobileView("thread");
      setShowNewConversation(false);
      setSearch("");
      setHistoryError("");
      setPageError("");
    } catch (error) {
      setPageError(getErrorMessage(error, "Unable to start a conversation."));
    }
  };

  return (
    <div className="space-y-2">
      {pageErrorMessage && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
          {pageErrorMessage}
        </p>
      )}
      {socketError && (
        <p role="status" className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
          {socketError}
        </p>
      )}
      {historyError && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
          {historyError}
        </p>
      )}

      <section className="grid h-[calc(100dvh-190px)] min-h-[470px] max-h-[760px] w-full grid-cols-1 overflow-hidden rounded-xl border border-gray-200 bg-white lg:grid-cols-[290px_minmax(0,1fr)]">
        <div
          className={`min-h-0 border-r border-gray-100 ${
            mobileView === "list" ? "flex" : "hidden"
          } flex-col lg:flex`}
        >
          <ConversationList
            conversations={filteredConversations}
            selectedId={selectedId}
            search={search}
            onSearchChange={setSearch}
            onSelect={handleSelectConversation}
            onNewConversation={() => setShowNewConversation(true)}
          />
        </div>

        <div
          className={`min-h-0 min-w-0 ${
            mobileView === "thread" ? "flex" : "hidden"
          } flex-col lg:flex`}
        >
          {loading && !sessionMissing ? (
            <div className="flex flex-1 items-center justify-center text-sm text-gray-500">
              Loading messages...
            </div>
          ) : selectedConversation ? (
            <ConversationThread
              conversation={selectedConversation}
              onSendMessage={handleSendMessage}
              onBack={() => setMobileView("list")}
            />
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
              <MessageCircle size={34} className="text-violet-200" />
              <h2 className="mt-3 text-sm font-semibold text-gray-700">
                Select a conversation
              </h2>
              <p className="mt-1 max-w-xs text-xs leading-5 text-gray-400">
                Choose an eligible contact or start a new conversation.
              </p>
              <button
                type="button"
                onClick={() => setShowNewConversation(true)}
                className="mt-4 rounded-lg bg-violet-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-violet-700"
              >
                New message
              </button>
            </div>
          )}
        </div>

        {showNewConversation && (
          <NewConversationModal
            contacts={contacts}
            onClose={() => setShowNewConversation(false)}
            onSelectContact={handleStartConversation}
          />
        )}
      </section>
    </div>
  );
}

export default Messages;
