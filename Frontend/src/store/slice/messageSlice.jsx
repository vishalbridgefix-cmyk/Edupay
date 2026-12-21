import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../../service/api";

// Initial State
const initialState = {
  contacts: [],
  conversations: [],
  selectedConversationId: "",

  contactsLoading: false,
  conversationsLoading: false,
  historyLoading: false,
  startingConversation: false,

  pageError: "",
  historyError: "",
  socketError: "",

  historyRequestId: null,
};

// Helper Functions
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

  if (elapsedMinutes < 1440) {
    return `${Math.floor(elapsedMinutes / 60)}h`;
  }

  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
  }).format(date);
};

const getErrorMessage = (error, fallback) => {
  const message = error?.response?.data?.message || error?.message;

  return Array.isArray(message) ? message.join(", ") : message || fallback;
};

// Normalize Contact
const normalizeContact = (contact) => ({
  id: String(contact?.id || contact?._id || ""),
  name: contact?.name || contact?.fullName || "User",
  role: getRoleLabel(contact?.role),
  initials: getInitials(contact?.name || contact?.fullName),
  avatarClass: getAvatarClass(contact?.role),
  profileImage: contact?.profileImage || contact?.ProfileImage || "",
});

// Normalize Conversation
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

// 1. Fetch Contacts
export const fetchMessageContacts = createAsyncThunk(
  "message/fetchContacts",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/messages/contacts");

      const records = response?.data?.data;

      if (!Array.isArray(records)) {
        throw new Error("Invalid contacts response.");
      }

      return records.map(normalizeContact);
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Unable to load contacts."),
      );
    }
  },
);

// 2. Fetch Conversations
export const fetchConversations = createAsyncThunk(
  "message/fetchConversations",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/messages/conversations");

      const records = response?.data?.data;

      if (!Array.isArray(records)) {
        throw new Error("Invalid conversations response.");
      }

      return records.map(normalizeConversation);
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Unable to load conversations."),
      );
    }
  },
);

// 3. Fetch Message History
export const fetchMessages = createAsyncThunk(
  "message/fetchMessages",
  async ({ conversationId, currentUserId }, { rejectWithValue }) => {
    try {
      const response = await api.get(
        `/messages/conversations/${conversationId}/messages`,
      );

      const records = response?.data?.data;

      if (!Array.isArray(records)) {
        throw new Error("Invalid message history response.");
      }

      return {
        conversationId,

        messages: records.map((message) => {
          const sender = message?.senderId || message?.sender;

          const senderId =
            typeof sender === "object" && sender !== null
              ? sender._id || sender.id
              : sender;

          return {
            id: String(message?._id || message?.id || ""),

            sender: String(senderId) === String(currentUserId) ? "me" : "them",

            text: message?.text || "",

            time: formatMessageTime(message?.createdAt),
          };
        }),
      };
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Unable to load messages."),
      );
    }
  },
);

// 4. Start New Conversation
export const startConversation = createAsyncThunk(
  "message/startConversation",
  async (recipientId, { rejectWithValue }) => {
    try {
      const response = await api.post("/messages/conversations", {
        recipientId,
      });

      const record = response?.data?.data;

      if (!record) {
        throw new Error("Invalid conversation response.");
      }

      return normalizeConversation(record);
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Unable to start conversation."),
      );
    }
  },
);

// Message Slice
const messageSlice = createSlice({
  name: "message",
  initialState,

  reducers: {
    // Select Conversation
    setSelectedConversation: (state, action) => {
      state.selectedConversationId = action.payload;
      state.historyError = "";
    },

    // Add Incoming or Sent Message
    addMessage: (state, action) => {
      const { conversationId, message } = action.payload;

      const conversation = state.conversations.find(
        (item) => item.id === conversationId,
      );

      if (!conversation) return;

      const alreadyExists = conversation.messages.some(
        (item) => item.id === message.id,
      );

      if (!alreadyExists) {
        conversation.messages.push(message);
      }

      conversation.lastMessage = message.text;
      conversation.lastMessageTime = "Now";

      if (message.sender === "them") {
        if (state.selectedConversationId !== conversationId) {
          conversation.unread += 1;
        } else {
          conversation.unread = 0;
        }
      }

      // Move updated conversation to the top
      state.conversations = [
        conversation,
        ...state.conversations.filter((item) => item.id !== conversationId),
      ];
    },

    // Replace Conversation Message History
    setConversationMessages: (state, action) => {
      const { conversationId, messages } = action.payload;

      const conversation = state.conversations.find(
        (item) => item.id === conversationId,
      );

      if (conversation) {
        const mergedMessages = [...conversation.messages, ...messages];

        conversation.messages = Array.from(
          new Map(
            mergedMessages.map((message) => [message.id, message]),
          ).values(),
        );

        conversation.unread = 0;
      }
    },

    // Mark Conversation as Read
    markConversationRead: (state, action) => {
      const conversation = state.conversations.find(
        (item) => item.id === action.payload,
      );

      if (conversation) {
        conversation.unread = 0;
      }
    },

    // Update Socket Error
    setSocketError: (state, action) => {
      state.socketError = action.payload;
    },

    // Clear Errors
    clearMessageErrors: (state) => {
      state.pageError = "";
      state.historyError = "";
      state.socketError = "";
    },

    // Reset Messaging State
    resetMessages: () => initialState,
  },

  extraReducers: (builder) => {
    builder

      // Fetch Contacts
      .addCase(fetchMessageContacts.pending, (state) => {
        state.contactsLoading = true;
        state.pageError = "";
      })

      .addCase(fetchMessageContacts.fulfilled, (state, action) => {
        state.contacts = action.payload;
        state.contactsLoading = false;
      })

      .addCase(fetchMessageContacts.rejected, (state, action) => {
        state.contactsLoading = false;
        state.pageError = action.payload;
      })

      // Fetch Conversations
      .addCase(fetchConversations.pending, (state) => {
        state.conversationsLoading = true;
      })

      .addCase(fetchConversations.fulfilled, (state, action) => {
        state.conversations = action.payload.map((conversation) => {
          const existing = state.conversations.find(
            (item) => item.id === conversation.id,
          );

          return existing
            ? {
                ...conversation,
                messages: existing.messages,
              }
            : conversation;
        });

        state.conversationsLoading = false;
      })

      .addCase(fetchConversations.rejected, (state, action) => {
        state.conversationsLoading = false;
        state.pageError = action.payload;
      })

      // Fetch Messages
      .addCase(fetchMessages.pending, (state, action) => {
        state.historyLoading = true;
        state.historyError = "";
        state.historyRequestId = action.meta.requestId;
      })

      .addCase(fetchMessages.fulfilled, (state, action) => {
        if (state.historyRequestId !== action.meta.requestId) {
          return;
        }

        const { conversationId, messages } = action.payload;

        const conversation = state.conversations.find(
          (item) => item.id === conversationId,
        );

        if (conversation) {
          const mergedMessages = [...conversation.messages, ...messages];

          conversation.messages = Array.from(
            new Map(
              mergedMessages.map((message) => [message.id, message]),
            ).values(),
          );

          conversation.unread = 0;
        }

        state.historyLoading = false;
        state.historyRequestId = null;
      })

      .addCase(fetchMessages.rejected, (state, action) => {
        if (state.historyRequestId !== action.meta.requestId) {
          return;
        }

        state.historyLoading = false;
        state.historyError = action.payload;
        state.historyRequestId = null;
      })

      // Start Conversation
      .addCase(startConversation.pending, (state) => {
        state.startingConversation = true;
        state.pageError = "";
      })

      .addCase(startConversation.fulfilled, (state, action) => {
        const conversation = action.payload;

        const existing = state.conversations.find(
          (item) => item.id === conversation.id,
        );

        if (!existing) {
          state.conversations.unshift(conversation);
        }

        state.startingConversation = false;
        state.selectedConversationId = conversation.id;
      })

      .addCase(startConversation.rejected, (state, action) => {
        state.startingConversation = false;
        state.pageError = action.payload;
      });
  },
});

// Export Actions
export const {
  setSelectedConversation,
  addMessage,
  setConversationMessages,
  markConversationRead,
  setSocketError,
  clearMessageErrors,
  resetMessages,
} = messageSlice.actions;

// Export Reducer
export default messageSlice.reducer;
