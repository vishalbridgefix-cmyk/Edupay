import Joi from "joi";
import { validationMessages } from "../constants/messages.js";
import { HttpStatusCode } from "../constants/httpStatus.js";

// Common Assignment Fields
const assignmentFields = {
  title: Joi.string().trim().messages({
    "string.empty": "Assignment title is required",
    "string.base": "Assignment title must be a string",
  }),

  instruction: Joi.string().trim().messages({
    "string.empty": "Assignment instructions are required",
    "string.base": "Assignment instructions must be a string",
  }),

  url: Joi.string().allow(null, "").messages({
    "string.base": "URL must be a string",
  }),

  format: Joi.string()
    .valid("video", "github", "pdf", "ppt")
    .messages({
      "any.only": "Format must be video, github, pdf, or ppt",
    }),

  duration: Joi.number().min(1).messages({
    "number.base": "Duration must be a number",
    "number.min": "Duration must be at least 1",
  }),

  level: Joi.string().valid("easy", "medium", "hard").messages({
    "any.only": "Level must be easy, medium, or hard",
  }),

  totalMarks: Joi.number().min(1).messages({
    "number.base": "Total marks must be a number",
    "number.min": "Total marks must be at least 1",
  }),

  passingMarks: Joi.number().min(0).messages({
    "number.base": "Passing marks must be a number",
    "number.min": "Passing marks cannot be negative",
  }),

  deadline: Joi.date().messages({
    "date.base": "Please provide a valid deadline",
  }),

  order: Joi.number().integer().min(1).messages({
    "number.base": "Order must be a number",
    "number.integer": "Order must be a whole number",
    "number.min": "Order must be at least 1",
  }),
};

// Update Assignment Schema
const updateAssignmentSchema = Joi.object(assignmentFields)
  .min(1)
  .unknown(false)
  .messages({
    "object.min": "At least one field is required to update the assignment",
    "object.unknown": "Unknown fields are not allowed",
  })
  .custom((value, helpers) => {
    if (
      value.totalMarks !== undefined &&
      value.passingMarks !== undefined &&
      value.passingMarks > value.totalMarks
    ) {
      return helpers.error("any.invalid");
    }

    return value;
  })
  .messages({
    "any.invalid": "Passing marks cannot exceed total marks",
  });

// Update Assignment Status Schema
const updateAssignmentStatusSchema = Joi.object({
  status: Joi.string()
    .valid("draft", "publish")
    .required()
    .messages({
      "any.required": "Assignment status is required",
      "any.only": "Status must be draft or publish",
    }),
})
  .unknown(false);

// Validation Middleware
const validateData = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      return res.status(HttpStatusCode.BAD_REQUEST).json({
        success: false,
        message: validationMessages.ASSIGNMENT_VALIDATION_FAILED,
        errors: error.details.map((detail) => detail.message),
      });
    }

    req.body = value;
    next();
  };
};

export const validateUpdateAssignment = validateData(
  updateAssignmentSchema,
);

export const validateUpdateAssignmentStatus = validateData(
  updateAssignmentStatusSchema,
);