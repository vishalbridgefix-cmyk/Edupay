import mongoose from "mongoose";
import { Messages } from "../constants/messages.js";

const conversationSchema = new mongoose.Schema(
  {
    participants: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "users",
          required: true,
        },
      ],
      required: true,
      validate: {
        validator(participants) {
          return (
            participants.length === 2 &&
            String(participants[0]) !== String(participants[1])
          );
        },
        message: Messages.CONVERSATION_DISTINCT_PARTICIPANTS,
      },
    },
    participantKey: {
      type: String,
      required: true,
      unique: true,
    },
    lastMessageText: {
      type: String,
      default: "",
      trim: true,
    },
    lastMessageAt: {
      type: Date,
      default: null,
    },
    unreadCounts: {
      type: Map,
      of: Number,
      default: () => ({}),
    },
  },
  { timestamps: true },
);

conversationSchema.pre("validate", function () {
  if (this.participants?.length === 2) {
    this.participantKey = this.participants
      .map((participant) => String(participant))
      .sort()
      .join(":");
  }
});

conversationSchema.index({ participants: 1, lastMessageAt: -1 });

const Conversation = mongoose.model("Conversation", conversationSchema);

const messageSchema = new mongoose.Schema(
  {
    conversationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Conversation",
      required: true,
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
      required: true,
    },
    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
  },
  { timestamps: true },
);

messageSchema.index({ conversationId: 1, createdAt: 1 });

const Message = mongoose.model("Message", messageSchema);

export { Conversation, Message };
