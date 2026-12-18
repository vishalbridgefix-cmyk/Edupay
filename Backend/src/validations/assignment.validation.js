import { extname } from "path";
import Joi from "joi";
import { validationMessages } from "../constants/messages.js";
import { HttpStatusCode } from "../constants/httpStatus.js";

// ASSIGNMENT VALIDATION SCHEMA (used for create; update is forked from it)
const assignmentSchema = Joi.object({
  title: Joi.string().trim().min(3).max(100).required().messages({
    "string.empty": validationMessages.ASSIGNMENT_TITLE_REQUIRED,
    "string.min": validationMessages.ASSIGNMENT_TITLE_MIN,
    "string.max": validationMessages.ASSIGNMENT_TITLE_MAX,
    "string.base": validationMessages.ASSIGNMENT_TITLE_INVALID,
    "any.required": validationMessages.ASSIGNMENT_TITLE_REQUIRED,
  }),

  instruction: Joi.string().trim().required().messages({
    "string.empty": validationMessages.ASSIGNMENT_INSTRUCTIONS_REQUIRED,
    "string.base": validationMessages.ASSIGNMENT_INSTRUCTIONS_INVALID,
    "any.required": validationMessages.ASSIGNMENT_INSTRUCTIONS_REQUIRED,
  }),

  url: Joi.when("format", {
    is: "github",
    then: Joi.string().trim().uri().required().messages({
      "string.empty": validationMessages.ASSIGNMENT_URL_REQUIRED,
      "string.uri": validationMessages.ASSIGNMENT_URL_INVALID,
      "string.base": validationMessages.ASSIGNMENT_URL_INVALID,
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
    "number.min": validationMessages.ASSIGNMENT_DURATION_INVALID,
    "any.required": validationMessages.ASSIGNMENT_DURATION_INVALID,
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
    "number.min": validationMessages.ASSIGNMENT_PASSING_MARKS_NEGATIVE,
    "any.required": validationMessages.FIELD_REQUIRED,
  }),

  deadline: Joi.date().iso().required().messages({
    "date.base": validationMessages.ASSIGNMENT_DEADLINE_INVALID,
    "date.format": validationMessages.ASSIGNMENT_DEADLINE_INVALID,
    "any.required": validationMessages.ASSIGNMENT_DEADLINE_INVALID,
  }),
})
  .custom((value, helpers) => {
    if (
      value.totalMarks !== undefined &&
      value.passingMarks !== undefined &&
      value.passingMarks > value.totalMarks
    ) {
      return helpers.error("assignment.marks");
    }

    return value;
  })
  .messages({
    "assignment.marks": validationMessages.ASSIGNMENT_PASSING_MARKS_EXCEEDED,
  })
  .unknown(false);

// VALIDATE CREATE ASSIGNMENT
export const validateCreateAssignment = (req, res, next) => {
  const { error, value } = assignmentSchema.validate(req.body, {
    abortEarly: false,
    stripUnknown: false,
  });

  if (error) {
    return res.status(HttpStatusCode.BAD_REQUEST).json({
      success: false,
      message: error.details[0].message,
      errors: error.details.map((detail) => detail.message),
    });
  }

  req.body = value;

  next();
};

// UPDATE ASSIGNMENT VALIDATION
export const validateUpdateAssignment = (req, res, next) => {
  const updateSchema = assignmentSchema
    .fork(
      [
        "title",
        "instruction",
        "url",
        "format",
        "duration",
        "level",
        "totalMarks",
        "passingMarks",
        "deadline",
      ],
      (schema) => schema.optional(),
    )
    // order: allowed on update (for reordering assignments)
    .keys({
      order: Joi.number().integer().min(1).messages({
  "number.base": validationMessages.MODULE_ORDER_INVALID,
  "number.integer": validationMessages.MODULE_ORDER_INTEGER,
  "number.min": validationMessages.MODULE_ORDER_MIN,
}),
      grade: Joi.number().min(0).allow(null),
      grading: Joi.object({
        score: Joi.number().min(0).allow(null),
        maxScore: Joi.number().min(0).allow(null),
        breakdown: Joi.array().items(Joi.object()).default([]),
        feedback: Joi.string().allow("").trim(),
      }).allow(null),
      gradingBreakdown: Joi.array().items(
        Joi.object({
          label: Joi.string().allow("").optional(),
          name: Joi.string().allow("").optional(),
          score: Joi.number().min(0).allow(null),
          marks: Joi.number().min(0).allow(null),
          maxScore: Joi.number().min(0).allow(null),
          totalMarks: Joi.number().min(0).allow(null),
        }),
      ).default([]),
      instructorFeedback: Joi.string().allow("").trim(),
      submitted: Joi.boolean(),
    })
    .min(1)
    .messages({
      "object.min": validationMessages.ASSIGNMENT_UPDATE_FIELDS_REQUIRED,
    });

  const { error, value } = updateSchema.validate(req.body, {
    abortEarly: false,
    stripUnknown: false,
  });

  if (error) {
    return res.status(HttpStatusCode.BAD_REQUEST).json({
      success: false,
      message: error.details[0].message,
      errors: error.details.map((detail) => detail.message),
    });
  }

  req.body = value;

  next();
};
const assignmentFileTypes = {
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
    extensions: [".mp4", ".mov", ".m4v", ".webm", ".avi"],
    mimeTypes: [
      "video/mp4",
      "video/quicktime",
      "video/webm",
      "video/x-msvideo",
      "video/x-m4v",
    ],
  },
};

export const validateAssignmentFile = (req, res, next) => {
  const file = req.file;

  if (!file) {
    return res.status(HttpStatusCode.BAD_REQUEST).json({
      success: false,
     message: validationMessages.ASSIGNMENT_FILE_REQUIRED,
    });
  }

  const extension = extname(file.originalname).toLowerCase();

  const fileType = Object.values(assignmentFileTypes).find((type) =>
    type.extensions.includes(extension),
  );

  const validMimeType =
    file.mimetype === "application/octet-stream" ||
    fileType?.mimeTypes.includes(file.mimetype);

  if (!fileType || !validMimeType) {
    return res.status(HttpStatusCode.BAD_REQUEST).json({
      success: false,
      message: validationMessages.ASSIGNMENT_FILE_INVALID,
    });
  }

  next();
};