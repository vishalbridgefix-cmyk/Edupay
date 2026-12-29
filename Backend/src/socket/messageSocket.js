import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

import tokenBlacklistModel from "../models/tokenBlacklist.model.js";
import { Conversation, Message } from "../models/conversation.model.js";
import { validateMessagePayload } from "../validations/message.validation.js";
import { isEligibleMessagePair } from "../services/message.service.js";
import { Messages } from "../constants/messages.js";
import { ROLES, MESSAGING_ROLES } from "../constants/roles.js";
import { sendNotificationToUser } from "../services/notification.service.js";

const isAllowedOrigin = (origin) => {
  const configuredOrigins = (
    process.env.FRONTEND_URL || "https://localhost:5173"
  )
    .split(",")
    .map((url) => url.trim());

  const isLocalDevelopmentOrigin =
    process.env.NODE_ENV !== "production" &&
    /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin || "");

  return (
    !origin || configuredOrigins.includes(origin) || isLocalDevelopmentOrigin
  );
};

const getSocketUser = async (socket) => {
  const token = socket.handshake.auth?.token; //Fetch the token comes from frontend to verify user is valid or not

  if (typeof token !== "string" || !token) {
    throw new Error(Messages.SOCKET_AUTH_REQUIRED);
  }

  const blacklistedToken = await tokenBlacklistModel
    .findOne({ token })
    .select("_id")
    .lean(); //This code checks that the token is blacklisted or not

  if (blacklistedToken) {
    throw new Error(Messages.SOCKET_TOKEN_REVOKED);
  }

  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  if (
    !mongoose.Types.ObjectId.isValid(decoded.userId) ||
    !MESSAGING_ROLES.includes(decoded.role)
  ) {
    throw new Error(Messages.SOCKET_USERS_ONLY);
  }

  return {
    userId: String(decoded.userId),
    role: decoded.role,
  };
};

export const initializeMessageSocket = (httpServer) => {
  const io = new Server(httpServer, {
    //This line create the socket io server
    cors: {
      origin(origin, callback) {
        callback(null, isAllowedOrigin(origin));
      },
      credentials: true,
    },
  });

  io.use(async (socket, next) => {
    try {
      socket.data.user = await getSocketUser(socket);
      next();
    } catch (error) {
      next(new Error(error?.message || Messages.SOCKET_AUTH_FAILED));
    }
  });

  io.on("connection", (socket) => {
    const { userId, role } = socket.data.user;
    socket.join(`user:${userId}`);

    socket.on("message:send", async (payload, acknowledge) => {
      const respond = (result) => {
        if (typeof acknowledge === "function") {
          acknowledge(result);
        }
      };

      try {
        const { error, value } = validateMessagePayload(payload);

        if (error) {
          respond({
            success: false,
            message:
              error.details[0]?.message || Messages.INVALID_MESSAGE_PAYLOAD,
          });
          return;
        }

        const { conversationId, text } = value;
        const conversation = await Conversation.findOne({
          _id: conversationId,
          participants: userId,
        }).select("participants");

        if (!conversation) {
          respond({
            success: false,
            message: Messages.CONVERSATION_ACCESS_DENIED,
          });
          return;
        }

        const recipientId = conversation.participants
          .map((participant) => String(participant))
          .find((participantId) => participantId !== userId);

        if (!recipientId) {
          respond({
            success: false,
            message: Messages.CONVERSATION_RECIPIENT_NOT_FOUND,
          });
          return;
        }

        const learnerId = role === ROLES.LEARNER ? userId : recipientId;
        const instructorId = role === ROLES.INSTRUCTOR ? userId : recipientId;
        const eligible = await isEligibleMessagePair(learnerId, instructorId);

        if (!eligible) {
          respond({
            success: false,
            message: Messages.MESSAGING_NOT_AVAILABLE,
          });
          return;
        }

        const message = await Message.create({
          conversationId,
          sender: userId,
          text,
        });

        await Conversation.updateOne(
          { _id: conversationId },
          {
            $set: {
              lastMessageText: text,
              lastMessageAt: message.createdAt,
            },
            $inc: {
              [`unreadCounts.${recipientId}`]: 1,
            },
          },
        );

        const messageData = {
          id: String(message._id),
          conversationId: String(message.conversationId),
          senderId: userId,
          text: message.text,
          createdAt: message.createdAt,
        };

        io.to(`user:${userId}`)
          .to(`user:${recipientId}`)
          .emit("message:new", messageData);

        // Send Firebase Push Notification to Recipient
        sendNotificationToUser({
          userId: recipientId,
          title: "New Message",
          body: text,
          type: "message",
          data: {
            conversationId: String(conversationId),
            senderId: userId,
          },
        }).catch((error) => {
          console.error("Chat Push Notification Failed:", error);
        });

        respond({
          success: true,
          data: messageData,
        });
      } catch (error) {
        console.error("Socket Message Send Error:", error);
        respond({
          success: false,
          message: Messages.MESSAGE_SEND_FAILED,
        });
      }
    });
  });

  return io;
};
