import { extname } from "path";
import Joi from "joi";
import { validationMessages } from "../constants/messages.js";
import { HttpStatusCode } from "../constants/httpStatus.js";

// Common Assignment Fields
const assignmentFields = {
  title: Joi.string().trim().min(3).max(100).messages({
    "string.empty": validationMessages.ASSIGNMENT_TITLE_REQUIRED,
    "string.min": validationMessages.ASSIGNMENT_TITLE_MIN,
    "string.max": validationMessages.ASSIGNMENT_TITLE_MAX,
    "string.base": validationMessages.ASSIGNMENT_TITLE_INVALID,
  }),

  instruction: Joi.string().trim().required().messages({
    "string.empty": validationMessages.ASSIGNMENT_INSTRUCTION_REQUIRED,
    "any.required": validationMessages.ASSIGNMENT_INSTRUCTION_REQUIRED,
    "string.base": validationMessages.ASSIGNMENT_INSTRUCTION_INVALID,
  }),

  url: Joi.when("format", {
    is: "github",
    then: Joi.string().uri().required().messages({
      "string.empty": validationMessages.ASSIGNMENT_URL_REQUIRED,
      "string.uri": validationMessages.ASSIGNMENT_URL_INVALID,
      "any.required": validationMessages.ASSIGNMENT_URL_REQUIRED,
    }),
    otherwise: Joi.forbidden(),
  }),

  format: Joi.string()
    .valid("video", "github", "pdf", "ppt")
    .required()
    .messages({
      "any.only": validationMessages.ASSIGNMENT_FORMAT_INVALID,
      "any.required": validationMessages.ASSIGNMENT_FORMAT_REQUIRED,
      "string.base": validationMessages.ASSIGNMENT_FORMAT_INVALID,
    }),

  duration: Joi.number().min(1).required().messages({
    "number.base": validationMessages.ASSIGNMENT_DURATION_INVALID,
    "number.min": validationMessages.ASSIGNMENT_DURATION_MIN,
    "any.required": validationMessages.ASSIGNMENT_DURATION_REQUIRED,
  }),

  level: Joi.string().valid("easy", "medium", "hard").required().messages({
    "any.only": validationMessages.ASSIGNMENT_LEVEL_INVALID,
    "any.required": validationMessages.ASSIGNMENT_LEVEL_REQUIRED,
    "string.base": validationMessages.ASSIGNMENT_LEVEL_INVALID,
  }),

  totalMarks: Joi.number().min(1).required().messages({
    "number.base": validationMessages.ASSIGNMENT_TOTAL_MARKS_INVALID,
    "number.min": validationMessages.ASSIGNMENT_TOTAL_MARKS_MIN,
    "any.required": validationMessages.ASSIGNMENT_TOTAL_MARKS_REQUIRED,
  }),

  passingMarks: Joi.number().min(0).required().messages({
    "number.base": validationMessages.ASSIGNMENT_PASSING_MARKS_INVALID,
    "number.min": validationMessages.ASSIGNMENT_PASSING_MARKS_MIN,
    "any.required": validationMessages.ASSIGNMENT_PASSING_MARKS_REQUIRED,
  }),

  deadline: Joi.date().iso().required().messages({
    "date.base": validationMessages.ASSIGNMENT_DEADLINE_INVALID,
    "date.format": validationMessages.ASSIGNMENT_DEADLINE_INVALID,
    "any.required": validationMessages.ASSIGNMENT_DEADLINE_REQUIRED,
  }),
};

// Create Assignment Schema
const assignmentSchema = Joi.object({
  ...assignmentFields,
})
  .custom((assignment, helpers) => {
    if (assignment.passingMarks > assignment.totalMarks) {
      return helpers.error("assignment.marks");
    }

    return assignment;
  })
  .messages({
    "assignment.marks": validationMessages.ASSIGNMENT_PASSING_MARKS_EXCEEDED,
  })
  .unknown(false);

// Update Assignment Schema
const updateAssignmentSchema = assignmentSchema
  .fork(
    [
      "title",
      "instruction",
      "format",
      "duration",
      "level",
      "totalMarks",
      "passingMarks",
      "deadline",
    ],
    (schema) => schema.optional(),
  )
  .append({
    order: Joi.number().integer().min(1).messages({
      "number.base": validationMessages.ASSIGNMENT_ORDER_INVALID,
      "number.integer": validationMessages.ASSIGNMENT_ORDER_INTEGER,
      "number.min": validationMessages.ASSIGNMENT_ORDER_MIN,
    }),

    gradingBreakdown: Joi.array().messages({
      "array.base": validationMessages.ASSIGNMENT_GRADING_BREAKDOWN_INVALID,
    }),

    instructorFeedback: Joi.string().messages({
      "string.base": validationMessages.ASSIGNMENT_FEEDBACK_INVALID,
    }),

    submitted: Joi.boolean().messages({
      "boolean.base": validationMessages.ASSIGNMENT_SUBMITTED_INVALID,
    }),
  })
  .min(1)
  .messages({
    "object.min": validationMessages.ASSIGNMENT_UPDATE_FIELDS_REQUIRED,
  });

// Validation Middleware
const validateData = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: false,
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

// Assignment File Types
export const assignmentFileTypes = {
  pdf: {
    extensions: [".pdf"],
    mimeTypes: ["application/pdf"],
  },
  ppt: {
    extensions: [".ppt", ".pptx"],
    mimeTypes: [
      "application/vnd.ms-powerpoint",
      "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    ],
  },
  video: {
    extensions: [".mp4", ".mov", ".avi", ".mkv"],
    mimeTypes: [
      "video/mp4",
      "video/quicktime",
      "video/x-msvideo",
      "video/x-matroska",
    ],
  },
};

// Assignment File Validation
export const validateAssignmentFile = (req, res, next) => {
  if (!req.file) {
    return res.status(HttpStatusCode.BAD_REQUEST).json({
      success: false,
      message: validationMessages.ASSIGNMENT_FILE_REQUIRED,
    });
  }

  const extension = extname(req.file.originalname).toLowerCase();

  const fileType = Object.values(assignmentFileTypes).find((type) =>
    type.extensions.includes(extension),
  );

  if (
    !fileType ||
    (!fileType.mimeTypes.includes(req.file.mimetype) &&
      req.file.mimetype !== "application/octet-stream")
  ) {
    return res.status(HttpStatusCode.BAD_REQUEST).json({
      success: false,
      message: validationMessages.ASSIGNMENT_FILE_INVALID,
    });
  }

  next();
};

// Export Middlewares
export const validateCreateAssignment = validateData(assignmentSchema);

export const validateUpdateAssignment = validateData(updateAssignmentSchema);
