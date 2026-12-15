
import mongoose from "mongoose";
import SavedCard from "../models/saveCard.model.js";
import { Messages } from "../constants/messages.js";
import { HttpStatusCode } from "../constants/httpStatus.js";

// POST - Create Saved Card
export const createSavedCard = async (req, res) => {
  try {
    const learnerId = req.user.userId;

    const {
      cardHolderName,
      lastFourDigits,
      expiryMonth,
      expiryYear,
      cardType,
    } = req.body;

    const savedCard = await SavedCard.create({
      learner: learnerId,
      cardHolderName,
      lastFourDigits,
      expiryMonth,
      expiryYear,
      cardType,
    });

    return res.status(HttpStatusCode.CREATED).json({
      success: true,
      message: Messages.CARD_CREATED,
      data: savedCard,
    });
  } catch (error) {
    console.error("Create saved card failed:", error);

    return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: Messages.INTERNAL_SERVER_ERROR,
    });
  }
};

// GET - Fetch All Saved Cards of Logged-in Learner
export const getSavedCards = async (req, res) => {
  try {
    const learnerId = req.user.userId;

    const savedCards = await SavedCard.find({
      learner: learnerId,
    }).sort({ createdAt: -1 });

    return res.status(HttpStatusCode.SUCCESS).json({
      success: true,
      message: Messages.CARDS_FETCHED,
      data: savedCards,
    });
  } catch (error) {
    console.error("Fetch saved cards failed:", error);

    return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: Messages.INTERNAL_SERVER_ERROR,
    });
  }
};

// PATCH - Update Saved Card
export const updateSavedCard = async (req, res) => {
  try {
    const learnerId = req.user.userId;
    const { cardId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(cardId)) {
      return res.status(HttpStatusCode.BAD_REQUEST).json({
        success: false,
        message: Messages.INVALID_ID,
      });
    }

    const allowedFields = [
      "cardHolderName",
      "lastFourDigits",
      "expiryMonth",
      "expiryYear",
      "cardType",
    ];

    const updateData = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    if (Object.keys(updateData).length === 0) {
      return res.status(HttpStatusCode.BAD_REQUEST).json({
        success: false,
        message: Messages.SAVE_CARD_UPDATE_FIELD_REQUIRED,
      });
    }

    const updatedCard = await SavedCard.findOneAndUpdate(
      {
        _id: cardId,
        learner: learnerId,
      },
      { $set: updateData },
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

    if (!updatedCard) {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        success: false,
        message: Messages.CARD_NOT_FOUND,
      });
    }

    return res.status(HttpStatusCode.SUCCESS).json({
      success: true,
      message: Messages.CARD_UPDATED,
      data: updatedCard,
    });
  } catch (error) {
    console.error("Update saved card failed:", error);

    return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: Messages.INTERNAL_SERVER_ERROR,
    });
  }
};

// DELETE - Delete Saved Card
export const deleteSavedCard = async (req, res) => {
  try {
    const learnerId = req.user.userId;
    const { cardId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(cardId)) {
      return res.status(HttpStatusCode.BAD_REQUEST).json({
        success: false,
        message: Messages.INVALID_ID,
      });
    }

    const deletedCard = await SavedCard.findOneAndDelete({
      _id: cardId,
      learner: learnerId,
    });

    if (!deletedCard) {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        success: false,
        message: Messages.CARD_NOT_FOUND,
      });
    }

    return res.status(HttpStatusCode.SUCCESS).json({
      success: true,
      message: Messages.CARD_DELETED,
    });
  } catch (error) {
    console.error("Delete saved card failed:", error);

    return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: Messages.INTERNAL_SERVER_ERROR,
    });
  }
};
