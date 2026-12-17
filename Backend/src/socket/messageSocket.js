import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

import tokenBlacklistModel from "../models/tokenBlacklist.model.js";
import { Conversation, Message } from "../models/conversation.model.js";
import { validateMessagePayload } from "../validations/message.validation.js";
import { isEligibleMessagePair } from "../services/message.service.js";

const isAllowedOrigin = (origin) => {
  const configuredOrigins = (process.env.FRONTEND_URL || "http://localhost:5173")
    .split(",")
    .map((url) => url.trim());

  const isLocalDevelopmentOrigin =
    process.env.NODE_ENV !== "production" &&
    /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin || "");

  return (
    !origin ||
    configuredOrigins.includes(origin) ||
    isLocalDevelopmentOrigin
  );
};

const getSocketUser = async (socket) => {
  const token = socket.handshake.auth?.token;

  if (typeof token !== "string" || !token) {
    throw new Error("Authentication token is required.");
  }

  const blacklistedToken = await tokenBlacklistModel
    .findOne({ token })
    .select("_id")
    .lean();

  if (blacklistedToken) {
    throw new Error("This authentication token has been revoked.");
  }

  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  if (
    !mongoose.Types.ObjectId.isValid(decoded.userId) ||
    !["learner", "instructor"].includes(decoded.role)
  ) {
    throw new Error("Only authenticated learners and instructors can connect.");
  }

  return {
    userId: String(decoded.userId),
    role: decoded.role,
  };
};

export const initializeMessageSocket = (httpServer) => {
  const io = new Server(httpServer, {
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
      next(new Error(error.message || "Socket authentication failed."));
    }
  });

  io.on("connection", (socket) => {
    const { userId } = socket.data.user;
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
            message: error.details[0]?.message || "Invalid message payload.",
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
            message: "Conversation not found or access denied.",
          });
          return;
        }

        const recipientId = conversation.participants
          .map((participant) => String(participant))
          .find((participantId) => participantId !== userId);

        if (!recipientId) {
          respond({
            success: false,
            message: "Conversation recipient was not found.",
          });
          return;
        }

        const { role } = socket.data.user;
        const learnerId = role === "learner" ? userId : recipientId;
        const instructorId = role === "instructor" ? userId : recipientId;
        const eligible = await isEligibleMessagePair(
          learnerId,
          instructorId,
        );

        if (!eligible) {
          respond({
            success: false,
            message: "Messaging is only available between enrolled learners and their instructors.",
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

        respond({
          success: true,
          data: messageData,
        });
      } catch (error) {
        console.error("Socket Message Send Error:", error);
        respond({
          success: false,
          message: "Unable to send message.",
        });
      }
    });
  });

  return io;
};
