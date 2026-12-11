
import Joi from "joi";
import { HttpStatusCode } from "../constants/httpStatus.js";
import { Messages } from "../constants/messages.js";

const cardFields = {
  cardHolderName: Joi.string()
    .trim()
    .min(3)
    .max(100)
    .messages({
      "string.empty": Messages.CARD_HOLDER_REQUIRED,
      "string.min": Messages.CARD_HOLDER_MIN,
      "string.max": Messages.CARD_HOLDER_MAX,
      "any.required": Messages.CARD_HOLDER_REQUIRED,
    }),

  lastFourDigits: Joi.string()
    .pattern(/^\d{4}$/)
    .messages({
      "string.pattern.base": Messages.LAST_FOUR_INVALID,
      "any.required": Messages.LAST_FOUR_REQUIRED,
    }),

  expiryMonth: Joi.string()
    .pattern(/^(0[1-9]|1[0-2])$/)
    .messages({
      "string.pattern.base": Messages.EXPIRY_MONTH_INVALID,
      "any.required": Messages.EXPIRY_MONTH_REQUIRED,
    }),

  expiryYear: Joi.string()
    .pattern(/^\d{4}$/)
    .messages({
      "string.pattern.base": Messages.EXPIRY_YEAR_INVALID,
      "any.required": Messages.EXPIRY_YEAR_REQUIRED,
    }),

  cardType: Joi.string()
    .valid(
      "Visa",
      "Mastercard",
      "American Express",
      "Discover",
      "RuPay",
      "Other"
    )
    .messages({
      "any.only": Messages.CARD_TYPE_INVALID,
    }),
};

// Create Saved Card Validation
const createSavedCardSchema = Joi.object({
  ...cardFields,
  cardHolderName: cardFields.cardHolderName.required(),
  lastFourDigits: cardFields.lastFourDigits.required(),
  expiryMonth: cardFields.expiryMonth.required(),
  expiryYear: cardFields.expiryYear.required(),
  cardType: cardFields.cardType.default("Other"),
}).unknown(false);

// Update Saved Card Validation
const updateSavedCardSchema = Joi.object(cardFields)
  .min(1)
  .unknown(false)
  .messages({
    "object.min": Messages.SAVE_CARD_UPDATE_FIELD_REQUIRED,
    "object.unknown": Messages.FIELD_NOT_ALLOWED,
  });

// Common Validation Middleware
const validate = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, {
    abortEarly: false,
    allowUnknown: false,
  });

  if (error) {
    return res.status(HttpStatusCode.BAD_REQUEST).json({
      success: false,
      message: Messages.VALIDATION_ERROR,
      errors: error.details.map((detail) => detail.message),
    });
  }

  req.body = value;
  next();
};

export const validateCreateSavedCard = validate(createSavedCardSchema);

export const validateUpdateSavedCard = validate(updateSavedCardSchema);
