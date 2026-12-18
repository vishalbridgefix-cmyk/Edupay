import Joi from "joi";

import { HttpStatusCode } from "../constants/httpStatus.js";

const createLearningActivitySchema = Joi.object({
  durationMinutes: Joi.number()
    .integer()
    .min(1)
    .max(1440)
    .required()
    .messages({
      "number.base": "Duration must be a valid number",
      "number.integer": "Duration must be in whole minutes",
      "number.min": "Duration must be at least 1 minute",
      "number.max": "Duration cannot exceed 1440 minutes",
      "any.required": "Duration is required",
    }),

  activityDate: Joi.date().iso().optional().messages({
    "date.base": "Activity date must be valid",
    "date.format": "Activity date must use ISO format",
  }),
}).unknown(false);

export const validateCreateLearningActivity = (req, res, next) => {
  const { error, value } = createLearningActivitySchema.validate(req.body, {
    abortEarly: false,
    stripUnknown: false,
  });

  if (error) {
    return res.status(HttpStatusCode.BAD_REQUEST).json({
      success: false,
      message: "Learning activity validation failed",
      errors: error.details.map((detail) => detail.message),
    });
  }

  req.body = value;
  next();
};
