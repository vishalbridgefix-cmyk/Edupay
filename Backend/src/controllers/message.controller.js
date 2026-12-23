import mongoose from "mongoose";
import { ROLES, MESSAGING_ROLES} from "../constants/roles.js";
import userModel from "../models/user.model.js";
import { Conversation, Message } from "../models/conversation.model.js";
import { HttpStatusCode } from "../constants/httpStatus.js";
import { Messages } from "../constants/messages.js";
import { getEligibleMessagePartnerIds } from "../services/message.service.js";

const isValidUserId = (userId) =>
  Boolean(userId && mongoose.Types.ObjectId.isValid(userId));

const formatConversation = (conversation, currentUserId) => {
  const partner = conversation?.participants?.find(
    (participant) => String(participant?._id) !== currentUserId,
  );//Participant id comes from mongodb so string is needed


  return {
    id: conversation?._id,
    partner: partner
      ? {
          id: partner?._id,
          name: partner?.fullName,
          role: partner?.role,
          profileImage: partner?.ProfileImage || "",
        }
      : null,
    lastMessageText: conversation?.lastMessageText,
    lastMessageAt: conversation?.lastMessageAt,
    unreadCount: conversation?.unreadCounts?.get(currentUserId) || 0,
  };
};

export const getMessageContacts = async (req, res) => {
  try {
    const { userId, role } = req.user || {};

    if (!isValidUserId(userId) || !MESSAGING_ROLES.includes(role)) {
      return res.status(HttpStatusCode.FORBIDDEN).json({
        success: false,
        message: Messages.FORBIDDEN,
      });
    }

    const partnerIds = await getEligibleMessagePartnerIds(userId, role);
    const partnerRole = role === ROLES.LEARNER ? ROLES.INSTRUCTOR : ROLES.LEARNER;
    const contacts = await userModel
      .find({
        _id: { $in: partnerIds },
        role: partnerRole,
      })
      .select("fullName role ProfileImage")
      .sort({ fullName: 1 })
      .lean();//this contact is basically used to fetch the list of users with whom the current user can message. It fetches the users based on their role and the eligible partner ids.

    return res.status(HttpStatusCode.SUCCESS).json({
      success: true,
      message: Messages.FETCHED,
      data: contacts,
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

    if (!isValidUserId(userId) || !MESSAGING_ROLES.includes(role))  {
      return res.status(HttpStatusCode.FORBIDDEN).json({
        success: false,
        message: Messages.FORBIDDEN,
      });
    }

    const partnerIds = await getEligibleMessagePartnerIds(userId, role);//This partnerIds is used to fetch the list of conversation which is enrolled 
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
      .sort({ lastMessageAt: -1, updatedAt: -1 });//This query fetch es the conversation which is enrolled with the current user oand the partner ids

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

    if (!isValidUserId(userId) || !MESSAGING_ROLES.includes(role))  {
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
        message: Messages.MESSAGING_NOT_AVAILABLE,
      });
    }//Check that the eligibility of the partner check that eligible or not

    const recipientRole = role === ROLES.LEARNER ? ROLES.INSTRUCTOR : ROLES.LEARNER;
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
    }//This participant filter is used to check the conversation is already exists or not. If exists fetch the conversation otherwise create a new conversation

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

    if (!isValidUserId(userId) || !MESSAGING_ROLES.includes(role)) {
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

    const partner = conversation?.participants?.find(
      (participant) => String(participant?._id) !== String(userId),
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
