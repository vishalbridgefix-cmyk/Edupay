import Joi from "joi";

import { HttpStatusCode } from "../constants/httpStatus.js";

export const createLearnerScheduleSchema = Joi.object({
  title: Joi.string().trim().min(1).max(120).required().messages({
    "string.empty": "Schedule title is required",
    "string.min": "Schedule title is required",
    "string.max": "Schedule title must be 120 characters or less",
    "any.required": "Schedule title is required",
  }),

  sessionDate: Joi.string()
    .pattern(/^\d{4}-\d{2}-\d{2}$/)
    .required()
    .messages({
      "string.pattern.base": "A valid session date is required",
      "any.required": "A valid session date is required",
    }),

  sessionTime: Joi.string()
    .pattern(/^([01]\d|2[0-3]):([0-5]\d)$/)
    .required()
    .messages({
      "string.pattern.base": "A valid session time is required",
      "any.required": "A valid session time is required",
    }),

  courseId: Joi.string().hex().length(24).required().messages({
    "string.hex": "A valid course ID is required",
    "string.length": "A valid course ID is required",
    "any.required": "Course ID is required",
  }),

  moduleId: Joi.string().hex().length(24).required().messages({
    "string.hex": "A valid module ID is required",
    "string.length": "A valid module ID is required",
    "any.required": "Module ID is required",
  }),

  lessonId: Joi.string().hex().length(24).required().messages({
    "string.hex": "A valid lesson ID is required",
    "string.length": "A valid lesson ID is required",
    "any.required": "Lesson ID is required",
  }),
});

export const validateCreateLearnerSchedule = (req, res, next) => {
  const { error, value } = createLearnerScheduleSchema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    return res.status(HttpStatusCode.BAD_REQUEST).json({
      success: false,
      message: "Schedule validation failed",
      errors: error.details.map((detail) => detail.message),
    });
  }

  req.body = value;
  next();
};

export const updateLearnerScheduleSchema = Joi.object({
  title: Joi.string().trim().min(1).max(120).messages({
    "string.empty": "Schedule title is required",
    "string.max": "Schedule title must be 120 characters or less",
  }),
  sessionDate: Joi.string()
    .pattern(/^\d{4}-\d{2}-\d{2}$/)
    .messages({
      "string.pattern.base": "A valid session date is required",
    }),
  sessionTime: Joi.string()
    .pattern(/^([01]\d|2[0-3]):([0-5]\d)$/)
    .messages({
      "string.pattern.base": "A valid session time is required",
    }),
  courseId: Joi.string().hex().length(24),
  moduleId: Joi.string().hex().length(24),
  lessonId: Joi.string().hex().length(24),
}).min(1);

export const validateUpdateLearnerSchedule = (req, res, next) => {
  const { error, value } = updateLearnerScheduleSchema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    return res.status(HttpStatusCode.BAD_REQUEST).json({
      success: false,
      message: "Schedule validation failed",
      errors: error.details.map((detail) => detail.message),
    });
  }

  req.body = value;
  next();
};
