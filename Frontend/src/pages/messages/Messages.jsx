import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { useDispatch, useSelector } from "react-redux";
import { io } from "socket.io-client";
import { MessageCircle } from "lucide-react";

import api from "../../service/api.js";

import {
  fetchMessageContacts,
  fetchConversations,
  fetchMessages,
  startConversation,
  setSelectedConversation,
  addMessage,
  markConversationRead,
  setSocketError,
} from "../../store/slice/messageSlice";

import ConversationList from "./Sub Component/ConversationList.jsx";
import ConversationThread from "./Sub Component/ConversationThread.jsx";
import NewConversationModal from "./Sub Component/NewConversationModal.jsx";

// Format message time
const formatMessageTime = (value) => {
  const date = new Date(value);

  if (!Number.isFinite(date.getTime())) return "";

  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
};

const getErrorMessage = (error, fallback) => {
  const message = error?.response?.data?.message || error?.message;

  return Array.isArray(message) ? message.join(", ") : message || fallback;
};

function Messages() {
  const dispatch = useDispatch();

  // Authentication State
  const { user, token } = useSelector((state) => state?.auth || {});

  const userId = user?._id;
  const sessionMissing = !token || !userId;

  // Message Redux State
  const {
    contacts,
    conversations,
    selectedConversationId,

    contactsLoading,
    conversationsLoading,
    historyLoading,
    startingConversation,

    pageError,
    historyError,
    socketError,
  } = useSelector((state) => state.message);

  // Local UI State
  const [search, setSearch] = useState("");
  const [showNewConversation, setShowNewConversation] = useState(false);
  const [mobileView, setMobileView] = useState("list");

  // Refs
  const socketRef = useRef(null);
  const selectedIdRef = useRef(selectedConversationId);
  const conversationsRef = useRef(conversations);

  // Keep refs updated
  useEffect(() => {
    selectedIdRef.current = selectedConversationId;
  }, [selectedConversationId]);

  useEffect(() => {
    conversationsRef.current = conversations;
  }, [conversations]);

  // 1. Fetch Contacts and Conversations
  useEffect(() => {
    if (sessionMissing) return undefined;

    let ignore = false;

    const loadMessagesPage = async () => {
      const contactsPromise = dispatch(fetchMessageContacts());

      try {
        const conversationRecords =
          await dispatch(fetchConversations()).unwrap();

        if (
          !ignore &&
          !selectedIdRef.current &&
          conversationRecords.length > 0
        ) {
          const firstConversationId = conversationRecords[0].id;

          dispatch(setSelectedConversation(firstConversationId));

          dispatch(markConversationRead(firstConversationId));
        }
      } catch (error) {
        console.error("Conversation loading error:", error);
      }

      try {
        await contactsPromise.unwrap();
      } catch (error) {
        console.error("Contact loading error:", error);
      }
    };

    loadMessagesPage();

    return () => {
      ignore = true;
    };
  }, [dispatch, sessionMissing, token, userId]);

  // 2. Fetch Selected Conversation Message History
  useEffect(() => {
    if (!selectedConversationId || sessionMissing) {
      return undefined;
    }

    dispatch(
      fetchMessages({
        conversationId: selectedConversationId,
        currentUserId: userId,
      }),
    );

    dispatch(markConversationRead(selectedConversationId));
  }, [dispatch, selectedConversationId, userId, sessionMissing]);

  // 3. Socket.IO Connection
  useEffect(() => {
    if (!token || !userId) return undefined;

    const socketUrl = String(
      api.defaults.baseURL || window.location.origin,
    ).replace(/\/api\/?$/, "");

    const socket = io(socketUrl, {
      auth: { token },
      withCredentials: true,
    });

    socketRef.current = socket;

    // Socket Connected
    const handleConnect = () => {
      dispatch(setSocketError(""));
    };

    // Socket Connection Error
    const handleConnectError = (error) => {
      dispatch(
        setSocketError(
          getErrorMessage(error, "Unable to connect to live messaging."),
        ),
      );
    };

    // 4. Receive New Message
    const handleNewMessage = (record) => {
      const conversationId = String(record?.conversationId || "");

      if (!conversationId) return;

      const sender = record?.senderId || record?.sender;

      const senderId =
        typeof sender === "object" && sender !== null
          ? sender._id || sender.id
          : sender;

      // Format incoming message inline
      const message = {
        id: String(record?._id || record?.id || ""),

        sender: String(senderId) === String(userId) ? "me" : "them",

        text: record?.text || "",

        time: formatMessageTime(record?.createdAt),
      };

      const conversationExists = conversationsRef.current.some(
        (conversation) => conversation.id === conversationId,
      );

      // If conversation is not in the inbox, refresh it
      if (!conversationExists) {
        dispatch(fetchConversations());
        return;
      }

      // Add message to Redux
      dispatch(
        addMessage({
          conversationId,
          message,
        }),
      );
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
  }, [dispatch, token, userId]);

  // 5. Filter Conversations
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

  // Selected Conversation
  const selectedConversation = conversations.find(
    (conversation) => conversation.id === selectedConversationId,
  );

  const pageErrorMessage = sessionMissing
    ? "Your login session is unavailable. Please sign in again."
    : pageError;

  const handleSelectConversation = (conversationId) => {
    selectedIdRef.current = conversationId;

    dispatch(setSelectedConversation(conversationId));

    dispatch(markConversationRead(conversationId));

    setMobileView("thread");
  };

  //For Sending a Message
  const handleSendMessage = (text) =>
    new Promise((resolve, reject) => {
      const socket = socketRef.current;
      const conversationId = selectedIdRef.current;

      if (!socket?.connected) {
        reject(new Error("Live messaging is not connected. Please try again."));
        return;
      }

      if (!conversationId) {
        reject(new Error("Please select a conversation."));
        return;
      }

      socket.timeout(10000).emit(
        "message:send",
        {
          conversationId,
          text,
        },
        (timeoutError, response) => {
          if (timeoutError) {
            reject(new Error("Message sending timed out. Please try again."));
            return;
          }

          if (!response?.success) {
            reject(new Error(response?.message || "Unable to send message."));
            return;
          }

          // Format sent message inline
          const sentRecord = response?.data;

          if (sentRecord) {
            const sender = sentRecord?.senderId || sentRecord?.sender || userId;

            const senderId =
              typeof sender === "object" && sender !== null
                ? sender._id || sender.id
                : sender;

            const message = {
              id: String(sentRecord?._id || sentRecord?.id || ""),

              sender: String(senderId) === String(userId) ? "me" : "them",

              text: sentRecord?.text || text,

              time: formatMessageTime(sentRecord?.createdAt || new Date()),
            };

            dispatch(
              addMessage({
                conversationId,
                message,
              }),
            );
          }

          resolve(response.data);
        },
      );
    });

  //For starting a new conversation
  const handleStartConversation = async (contact) => {
    const existing = conversations.find(
      (conversation) => conversation.partnerId === String(contact.id),
    );

    try {
      let conversation = existing;

      if (!conversation) {
        conversation = await dispatch(startConversation(contact.id)).unwrap();
      }

      selectedIdRef.current = conversation.id;

      dispatch(setSelectedConversation(conversation.id));

      dispatch(markConversationRead(conversation.id));

      setMobileView("thread");
      setShowNewConversation(false);
      setSearch("");
    } catch (error) {
      console.error("Start conversation error:", error);
    }
  };

  // Initial Loading
  const loading = contactsLoading || conversationsLoading;

  return (
    <div className="space-y-2">
      {/* Page Error */}
      {pageErrorMessage && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700"
        >
          {pageErrorMessage}
        </p>
      )}

      {socketError && (
        <p
          role="status"
          className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800"
        >
          {socketError}
        </p>
      )}

      {historyError && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700"
        >
          {historyError}
        </p>
      )}

      <section className="grid h-[calc(100dvh-190px)] min-h-[470px] max-h-[760px] w-full grid-cols-1 overflow-hidden rounded-xl border border-gray-200 bg-white lg:grid-cols-[290px_minmax(0,1fr)]">
        //Showing conversation list on left side and conversation thread on
        right side. On mobile view, only one of them is shown at a time.
        <div
          className={`min-h-0 border-r border-gray-100 ${
            mobileView === "list" ? "flex" : "hidden"
          } flex-col lg:flex`}
        >
          <ConversationList
            conversations={filteredConversations}
            selectedId={selectedConversationId}
            search={search}
            onSearchChange={setSearch}
            onSelect={handleSelectConversation}
            onNewConversation={() => setShowNewConversation(true)}
          />
        </div>
        {/* Conversation Thread */}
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

      {historyLoading && selectedConversation && (
        <p className="text-xs text-gray-400">Loading conversation history...</p>
      )}

      {startingConversation && (
        <p className="text-xs text-gray-400">Starting conversation...</p>
      )}
    </div>
  );
}

export default Messages;
