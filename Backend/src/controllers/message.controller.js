import mongoose from "mongoose";

import userModel from "../models/user.model.js";
import { Conversation, Message } from "../models/conversation.model.js";
import { HttpStatusCode } from "../constants/httpStatus.js";
import { Messages } from "../constants/messages.js";
import { getEligibleMessagePartnerIds } from "../services/message.service.js";

const isValidUserId = (userId) =>
  Boolean(userId && mongoose.Types.ObjectId.isValid(userId));

const formatContact = (user) => ({
  id: user._id,
  name: user.fullName,
  role: user.role,
  profileImage: user.ProfileImage || "",
});

const formatConversation = (conversation, currentUserId) => {
  const currentUserIdString = String(currentUserId);
  const partner = conversation.participants.find(
    (participant) => String(participant._id) !== currentUserIdString,
  );

  return {
    id: conversation._id,
    partner: partner
      ? {
          id: partner._id,
          name: partner.fullName,
          role: partner.role,
          profileImage: partner.ProfileImage || "",
        }
      : null,
    lastMessageText: conversation.lastMessageText,
    lastMessageAt: conversation.lastMessageAt,
    unreadCount: conversation.unreadCounts.get(currentUserIdString) || 0,
  };
};

export const getMessageContacts = async (req, res) => {
  try {
    const { userId, role } = req.user || {};

    if (!isValidUserId(userId) || !["learner", "instructor"].includes(role)) {
      return res.status(HttpStatusCode.FORBIDDEN).json({
        success: false,
        message: Messages.FORBIDDEN,
      });
    }

    const partnerIds = await getEligibleMessagePartnerIds(userId, role);
    const partnerRole = role === "learner" ? "instructor" : "learner";
    const contacts = await userModel
      .find({
        _id: { $in: partnerIds },
        role: partnerRole,
      })
      .select("fullName role ProfileImage")
      .sort({ fullName: 1 })
      .lean();

    return res.status(HttpStatusCode.SUCCESS).json({
      success: true,
      message: Messages.FETCHED,
      data: contacts.map(formatContact),
    });
  } catch (error) {
    console.error("Get Message Contacts Error:", error);
    return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: Messages.INTERNAL_SERVER_ERROR,
    });
  }
};

export const getConversations = async (req, res) => {
  try {
    const { userId, role } = req.user || {};

    if (!isValidUserId(userId) || !["learner", "instructor"].includes(role)) {
      return res.status(HttpStatusCode.FORBIDDEN).json({
        success: false,
        message: Messages.FORBIDDEN,
      });
    }

    const partnerIds = await getEligibleMessagePartnerIds(userId, role);
    if (!partnerIds.length) {
      return res.status(HttpStatusCode.SUCCESS).json({
        success: true,
        message: Messages.FETCHED,
        data: [],
      });
    }

    const conversations = await Conversation.find({
      $and: [
        { participants: userId },
        { participants: { $in: partnerIds } },
      ],
    })
      .populate("participants", "fullName role ProfileImage")
      .sort({ lastMessageAt: -1, updatedAt: -1 });

    return res.status(HttpStatusCode.SUCCESS).json({
      success: true,
      message: Messages.FETCHED,
      data: conversations.map((conversation) =>
        formatConversation(conversation, userId),
      ),
    });
  } catch (error) {
    console.error("Get Conversations Error:", error);
    return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: Messages.INTERNAL_SERVER_ERROR,
    });
  }
};

export const startConversation = async (req, res) => {
  try {
    const { userId, role } = req.user || {};
    const { recipientId } = req.body || {};

    if (!isValidUserId(userId) || !["learner", "instructor"].includes(role)) {
      return res.status(HttpStatusCode.FORBIDDEN).json({
        success: false,
        message: Messages.FORBIDDEN,
      });
    }

    const partnerIds = await getEligibleMessagePartnerIds(userId, role);
    const isEligiblePartner = partnerIds.some(
      (partnerId) => String(partnerId) === String(recipientId),
    );

    if (!isEligiblePartner) {
      return res.status(HttpStatusCode.FORBIDDEN).json({
        success: false,
        message: "Messaging is only available between enrolled learners and their instructors.",
      });
    }

    const recipientRole = role === "learner" ? "instructor" : "learner";
    const recipient = await userModel
      .findOne({ _id: recipientId, role: recipientRole })
      .select("_id");

    if (!recipient) {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        success: false,
        message: Messages.NOT_FOUND,
      });
    }

    const participantFilter = {
      participants: { $all: [userId, recipientId], $size: 2 },
    };
    let conversation = await Conversation.findOne(participantFilter).populate(
      "participants",
      "fullName role ProfileImage",
    );
    let created = false;

    if (!conversation) {
      try {
        conversation = await Conversation.create({
          participants: [userId, recipientId],
        });
        created = true;
        await conversation.populate("participants", "fullName role ProfileImage");
      } catch (error) {
        if (error.code !== 11000) throw error;

        conversation = await Conversation.findOne(participantFilter).populate(
          "participants",
          "fullName role ProfileImage",
        );
        if (!conversation) throw error;
      }
    }

    return res.status(
      created ? HttpStatusCode.CREATED : HttpStatusCode.SUCCESS,
    ).json({
      success: true,
      message: created ? Messages.CREATED : Messages.FETCHED,
      data: formatConversation(conversation, userId),
    });
  } catch (error) {
    console.error("Start Conversation Error:", error);
    return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: Messages.INTERNAL_SERVER_ERROR,
    });
  }
};

export const getConversationMessages = async (req, res) => {
  try {
    const { userId, role } = req.user || {};
    const { conversationId } = req.params || {};

    if (!isValidUserId(userId) || !["learner", "instructor"].includes(role)) {
      return res.status(HttpStatusCode.FORBIDDEN).json({
        success: false,
        message: Messages.FORBIDDEN,
      });
    }

    const conversation = await Conversation.findOne({
      _id: conversationId,
      participants: userId,
    }).populate("participants", "_id role");

    if (!conversation) {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        success: false,
        message: Messages.NOT_FOUND,
      });
    }

    const partner = conversation.participants.find(
      (participant) => String(participant._id) !== String(userId),
    );
    const partnerIds = await getEligibleMessagePartnerIds(userId, role);
    const canAccessConversation = partnerIds.some(
      (partnerId) => String(partnerId) === String(partner?._id),
    );

    if (!canAccessConversation) {
      return res.status(HttpStatusCode.FORBIDDEN).json({
        success: false,
        message: Messages.FORBIDDEN,
      });
    }

    conversation.unreadCounts.set(String(userId), 0);
    await conversation.save();

    const messages = await Message.find({ conversationId })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    return res.status(HttpStatusCode.SUCCESS).json({
      success: true,
      message: Messages.FETCHED,
      data: messages.reverse(),
    });
  } catch (error) {
    console.error("Get Conversation Messages Error:", error);
    return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: Messages.INTERNAL_SERVER_ERROR,
    });
  }
};
