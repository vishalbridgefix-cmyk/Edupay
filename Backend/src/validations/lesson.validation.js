import Joi from "joi";
import { extname } from "path";
import { HttpStatusCode } from "../constants/httpStatus.js";
import { validationMessages } from "../constants/messages.js";

// Create Lesson Validation
export const createLessonSchema = Joi.object({
    title: Joi.string()
        .trim()
        .min(3)
        .max(100)
        .required()
        .messages({
            "string.empty": validationMessages.LESSON_TITLE_REQUIRED,
            "string.min": validationMessages.LESSON_TITLE_MIN,
            "string.max": validationMessages.LESSON_TITLE_MAX,
            "any.required": validationMessages.LESSON_TITLE_REQUIRED,
        }),

    description: Joi.string()
        .trim()
        .allow("")
        .optional(),

    contentType: Joi.string()
        .valid("video", "article", "slides", "resources")
        .required()
        .messages({
            "any.only": validationMessages.LESSON_CONTENT_TYPE_INVALID,
            "any.required": validationMessages.LESSON_CONTENT_TYPE_REQUIRED,
        }),

    content: Joi.string()
        .allow("")
        .optional(),

    videoUrl: Joi.string()
        .uri()
        .allow("")
        .optional(),

    duration: Joi.number()
        .min(0)
        .default(0),

    order: Joi.number()
        .integer()
        .min(1)
        .default(1),

    resources: Joi.array()
        .items(
            Joi.object({
                name: Joi.string().trim().required(),
                url: Joi.string().uri().required(),
                type: Joi.string()
                    .valid("pdf", "document", "image", "link", "other")
                    .default("other"),
            })
        )
        .default([]),
});

// Update Lesson Validation
export const updateLessonSchema = Joi.object({
    title: Joi.string()
        .trim()
        .min(3)
        .max(100),

    description: Joi.string()
        .trim()
        .allow(""),

    contentType: Joi.string()
        .valid("video", "article", "slides", "resources"),

    content: Joi.string()
        .allow(""),

    videoUrl: Joi.string()
        .uri()
        .allow(""),

    duration: Joi.number()
        .min(0),

    order: Joi.number()
        .integer()
        .min(1),

    resources: Joi.array()
        .items(
            Joi.object({
                name: Joi.string().trim().required(),
                url: Joi.string().uri().required(),
                type: Joi.string()
                    .valid("pdf", "document", "image", "link", "other")
                    .default("other"),
            })
        ),
}).min(1);

export const validateLessonData = (format, mediaUrl) => {
  const validFormats = ["video", "article", "slides", "resources"];

  if (!validFormats.includes(format)) {
    return "Invalid lesson format";
  }

  if (
    format === "video" &&
    (typeof mediaUrl !== "string" || !mediaUrl.trim())
  ) {
    return "Video URL is required for this lesson";
  }

  return null;
};

const lessonFileTypes = {
    slides: {
        extensions: [".ppt", ".pptx"],
        mimeTypes: [
            "application/vnd.ms-powerpoint",
            "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        ],
        message: validationMessages.LESSON_SLIDES_FILE_INVALID,
    },
    resource: {
        extensions: [".pdf"],
        mimeTypes: ["application/pdf"],
        message: validationMessages.LESSON_RESOURCE_FILE_INVALID,
    },
};

const createLessonFileValidator = (fieldName) => (req, res, next) => {
    const fileType = lessonFileTypes[fieldName];
    const file = req.file;

    if (!file) {
        return res.status(HttpStatusCode.BAD_REQUEST).json({
            success: false,
            message: validationMessages.LESSON_FILE_REQUIRED,
        });
    }

    const extension = extname(file.originalname).toLowerCase();
    const validMimeType =
        file.mimetype === "application/octet-stream" ||
        fileType.mimeTypes.includes(file.mimetype);

    if (!fileType.extensions.includes(extension) || !validMimeType) {
        return res.status(HttpStatusCode.BAD_REQUEST).json({
            success: false,
            message: fileType.message,
        });
    }

    next();
};

export const validateLessonSlidesFile = createLessonFileValidator("slides");
export const validateLessonResourceFile = createLessonFileValidator("resource");

export const validateLessonFileFormat = (format, fieldName) => {
    if (fieldName === "slides" && format !== "slides") {
        return validationMessages.LESSON_SLIDES_FORMAT_INVALID;
    }

    if (fieldName === "resource" && format !== "resources") {
        return validationMessages.LESSON_RESOURCE_FORMAT_INVALID;
    }

    return null;
};

const deleteLessonResourceParamsSchema = Joi.object({
    lessonId: Joi.string()
        .hex()
        .length(24)
        .required()
        .messages({
            "string.hex": validationMessages.LESSON_ID_INVALID,
            "string.length": validationMessages.LESSON_ID_INVALID,
            "any.required": validationMessages.LESSON_ID_INVALID,
        }),
    resourceId: Joi.string()
        .trim()
        .min(1)
        .max(255)
        .required()
        .messages({
            "string.empty": validationMessages.LESSON_RESOURCE_ID_REQUIRED,
            "string.min": validationMessages.LESSON_RESOURCE_ID_REQUIRED,
            "string.max": validationMessages.LESSON_RESOURCE_ID_INVALID,
            "any.required": validationMessages.LESSON_RESOURCE_ID_REQUIRED,
        }),
});

export const validateDeleteLessonResource = (req, res, next) => {
    const { error } = deleteLessonResourceParamsSchema.validate(req.params, {
        abortEarly: false,
        stripUnknown: true,
    });

    if (error) {
        return res.status(HttpStatusCode.BAD_REQUEST).json({
            success: false,
            message: error.details[0].message,
            errors: error.details.map((detail) => detail.message),
        });
    }

    next();
};
