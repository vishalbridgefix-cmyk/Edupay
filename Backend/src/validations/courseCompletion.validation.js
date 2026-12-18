import Joi from "joi";

import { HttpStatusCode } from "../constants/httpStatus.js";

const objectId = Joi.string().hex().length(24).required();

export const validateCourseProgressParams = (req, res, next) => {
  const schema = Joi.object({
    courseId: objectId.messages({
      "string.hex": "A valid course ID is required",
      "string.length": "A valid course ID is required",
      "any.required": "Course ID is required",
    }),
  });

  const { error, value } = schema.validate(req.params, {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    return res.status(HttpStatusCode.BAD_REQUEST).json({
      success: false,
      message: "Course completion validation failed",
      errors: error.details.map((detail) => detail.message),
    });
  }

  req.params = value;
  next();
};

export const validateMarkLessonCompletedParams = (req, res, next) => {
  const schema = Joi.object({
    courseId: objectId.messages({
      "string.hex": "A valid course ID is required",
      "string.length": "A valid course ID is required",
      "any.required": "Course ID is required",
    }),
    lessonId: objectId.messages({
      "string.hex": "A valid lesson ID is required",
      "string.length": "A valid lesson ID is required",
      "any.required": "Lesson ID is required",
    }),
  });

  const { error, value } = schema.validate(req.params, {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    return res.status(HttpStatusCode.BAD_REQUEST).json({
      success: false,
      message: "Lesson completion validation failed",
      errors: error.details.map((detail) => detail.message),
    });
  }

  req.params = value;
  next();
};
