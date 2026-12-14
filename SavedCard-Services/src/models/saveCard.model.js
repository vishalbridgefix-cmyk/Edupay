
import mongoose from "mongoose";

const saveCardSchema = new mongoose.Schema(
  {
    learner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
      required: true,
    },

    cardHolderName: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 100,
    },

    lastFourDigits: {
      type: String,
      required: true,
      match: /^\d{4}$/,
    },

    expiryMonth: {
      type: String,
      required: true,
      match: /^(0[1-9]|1[0-2])$/,
    },

    expiryYear: {
      type: String,
      required: true,
      match: /^\d{4}$/,
    },

    cardType: {
      type: String,
      enum: [
        "Visa",
        "Mastercard",
        "American Express",
        "Discover",
        "RuPay",
        "Other",
      ],
      default: "Other",
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster learner-wise card retrieval
saveCardSchema.index({ learner: 1 });

const SavedCard = mongoose.model("SavedCard", saveCardSchema);

export default SavedCard;
