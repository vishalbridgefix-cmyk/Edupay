import Joi from "joi";
import { HttpStatusCode } from "../constants/httpStatus.js";
import { Messages } from "../constants/messages.js";

const objectIdSchema = Joi.string().hex().length(24);

const startConversationSchema = Joi.object({
  recipientId: objectIdSchema.required(),
}).unknown(false);

const conversationParamsSchema = Joi.object({
  conversationId: objectIdSchema.required(),
}).unknown(false);

const messagePayloadSchema = Joi.object({
  conversationId: objectIdSchema.required(),
  text: Joi.string().trim().min(1).max(2000).required(),
}).unknown(false);

const createValidationMiddleware = (schema, source) => (req, res, next) => {
  const { error, value } = schema.validate(req[source], {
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

  req[source] = value;
  next();
};

export const validateStartConversation = createValidationMiddleware(
  startConversationSchema,
  "body",
);

export const validateConversationParams = createValidationMiddleware(
  conversationParamsSchema,
  "params",
);

export const validateMessagePayload = (payload) =>
  messagePayloadSchema.validate(payload, {
    abortEarly: false,
    allowUnknown: false,
  });
