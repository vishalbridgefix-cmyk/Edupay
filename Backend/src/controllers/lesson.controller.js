import mongoose from "mongoose";
import Lesson from "../models/lesson.model.js";
import Module from "../models/module.model.js";
import Course from "../models/course.model.js";
import { HttpStatusCode } from "../constants/httpStatus.js";
import { Messages, validationMessages } from "../constants/messages.js";
import { randomUUID } from "crypto";
import { extname } from "path";
import uploadToCloudinary from "../utils/uploadToCloudinary.js";
import cloudinary from "../config/cloudinary.js";
import { validateLessonFileFormat } from "../validations/lesson.validation.js";

const allowedFields = [
  "title",
  "description",
  "format",
  "videoUrl",
  "notes",
  "duration",
  "difficulty",
  "previewAccess",
  "completionRule",
];

const validateLessonData = (format, mediaUrl) => {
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

const uploadLessonFile = async (file, fieldName) => {
  const publicId = `${fieldName}-${randomUUID()}${extname(file.originalname).toLowerCase()}`;
  const result = await uploadToCloudinary(
    file.buffer,
    "EduPay/lessons",
    { resourceType: "raw", publicId },
  );

  return {
    url: result.secure_url,
    publicId: result.public_id,
  };
};

const verifyModuleOwnership = async (moduleId, instructorId) => {
  const module = await Module.findById(moduleId);

  if (!module) {
    return { error: "MODULE_NOT_FOUND" };
  }

  const course = await Course.findOne({
    _id: module.courseId,
    instructor: instructorId,
  });

  if (!course) {
    return { error: "UNAUTHORIZED" };
  }

  return { module, course };
};

// CREATE LESSON
const createLesson = async (req, res) => {
  try {
    const { moduleId } = req.params;
    const instructorId = req.user?.userId;

    if (!instructorId) {
      return res.status(HttpStatusCode.UNAUTHORIZED).json({
        success: false,
        message: Messages.INSTRUCTOR_ID_NOT_FOUND,
      });
    }

    if (!mongoose.Types.ObjectId.isValid(moduleId)) {
      return res.status(HttpStatusCode.BAD_REQUEST).json({
        success: false,
        message: Messages.INVALID_ID,
      });
    }

    // Verify module ownership
    const result = await verifyModuleOwnership(moduleId, instructorId);

    if (result.error === "MODULE_NOT_FOUND") {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        success: false,
        message: Messages.LESSON_MODULE_NOT_FOUND,
      });
    }

    if (result.error === "UNAUTHORIZED") {
      return res.status(HttpStatusCode.FORBIDDEN).json({
        success: false,
        message: Messages.LESSON_UNAUTHORIZED,
      });
    }

    // Collect allowed fields only
    const lessonData = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        lessonData[field] = req.body[field];
      }
    });

    const format = lessonData.format || "article";

    // Validate format and media URL
    const validationError = validateLessonData(format, lessonData.videoUrl);

    if (validationError) {
      return res.status(HttpStatusCode.BAD_REQUEST).json({
        success: false,
        message: validationError,
      });
    }

    // Article lessons do not use the media URL.
    if (format === "article") {
      lessonData.videoUrl = "";
    }

    // Generate automatic lesson order
    const lastLesson = await Lesson.findOne({ moduleId }).sort({ order: -1 });

    const nextOrder = lastLesson ? lastLesson.order + 1 : 1;

    // Create lesson
    const lesson = await Lesson.create({
      ...lessonData,
      moduleId,
      order: nextOrder,
    });

    return res.status(HttpStatusCode.CREATED).json({
      success: true,
      message: Messages.LESSON_CREATED,
      data: lesson,
    });
  } catch (error) {
    return res.status(HttpStatusCode.BAD_REQUEST).json({
      success: false,
      message: error.message,
    });
  }
};

// GET ALL LESSONS BY MODULE ID
const getLessonsByModule = async (req, res) => {
  try {
    console.log("GET LESSONS BY MODULE CONTROLLER CALLED");
    console.log("Params:", req.params);
    const { moduleId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(moduleId)) {
      return res.status(HttpStatusCode.BAD_REQUEST).json({
        success: false,
        message: Messages.INVALID_ID,
      });
    }

    const module = await Module.findById(moduleId);

    if (!module) {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        success: false,
        message: Messages.LESSON_MODULE_NOT_FOUND,
      });
    }

    const lessons = await Lesson.find({ moduleId }).sort({
      order: 1,
      createdAt: 1,
    });

    return res.status(HttpStatusCode.SUCCESS).json({
      success: true,
      message: Messages.LESSON_FETCHED,
      count: lessons.length,
      data: lessons,
    });
  } catch (error) {
    return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: error.message,
    });
  }
};

// GET LESSON BY ID
const getLessonById = async (req, res) => {
  try {
    const { lessonId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(lessonId)) {
      return res.status(HttpStatusCode.BAD_REQUEST).json({
        success: false,
        message: Messages.INVALID_ID,
      });
    }

    const lesson = await Lesson.findById(lessonId);

    if (!lesson) {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        success: false,
        message: Messages.LESSON_NOT_FOUND,
      });
    }

    return res.status(HttpStatusCode.SUCCESS).json({
      success: true,
      message: Messages.LESSON_FETCHED,
      data: lesson,
    });
  } catch (error) {
    return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE LESSON
const updateLesson = async (req, res) => {
  try {
    const { lessonId } = req.params;
    const instructorId = req.user?.userId;

    if (!instructorId) {
      return res.status(HttpStatusCode.UNAUTHORIZED).json({
        success: false,
        message: Messages.INSTRUCTOR_AUTH_REQUIRED,
      });
    }

    if (!mongoose.Types.ObjectId.isValid(lessonId)) {
      return res.status(HttpStatusCode.BAD_REQUEST).json({
        success: false,
        message: Messages.INVALID_ID,
      });
    }

    const lesson = await Lesson.findById(lessonId);

    if (!lesson) {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        success: false,
        message: Messages.LESSON_NOT_FOUND,
      });
    }

    // Verify instructor ownership
    const result = await verifyModuleOwnership(lesson.moduleId, instructorId);

    if (result.error === "MODULE_NOT_FOUND") {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        success: false,
        message: Messages.LESSON_MODULE_NOT_FOUND,
      });
    }

    if (result.error === "UNAUTHORIZED") {
      return res.status(HttpStatusCode.FORBIDDEN).json({
        success: false,
        message: Messages.LESSON_UNAUTHORIZED,
      });
    }

    // Collect allowed update fields
    const updateData = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    if (Object.keys(updateData).length === 0) {
      return res.status(HttpStatusCode.BAD_REQUEST).json({
        success: false,
        message: Messages.NO_VALID_FIELDS,
      });
    }

    // Determine final format and media URL
    const finalFormat = updateData.format ?? lesson.format;
    const finalVideoUrl =
      updateData.videoUrl !== undefined ? updateData.videoUrl : lesson.videoUrl;

    // Validate format and media URL
    const validationError = validateLessonData(finalFormat, finalVideoUrl);

    if (validationError) {
      return res.status(HttpStatusCode.BAD_REQUEST).json({
        success: false,
        message: validationError,
      });
    }

    // Article lessons do not use the media URL.
    if (finalFormat === "article") {
      updateData.videoUrl = "";
    }

    // Update document and run validators
    Object.assign(lesson, updateData);

    const updatedLesson = await lesson.save();

    return res.status(HttpStatusCode.SUCCESS).json({
      success: true,
      message: Messages.LESSON_UPDATED,
      data: updatedLesson,
    });
  } catch (error) {
    return res.status(HttpStatusCode.BAD_REQUEST).json({
      success: false,
      message: error.message,
    });
  }
};

const uploadLessonFileToLesson = async (req, res, fieldName) => {
  try {
    const { lessonId } = req.params;
    const instructorId = req.user?.userId;

    if (!instructorId) {
      return res.status(HttpStatusCode.UNAUTHORIZED).json({
        success: false,
        message: Messages.INSTRUCTOR_AUTH_REQUIRED,
      });
    }

    if (!mongoose.Types.ObjectId.isValid(lessonId)) {
      return res.status(HttpStatusCode.BAD_REQUEST).json({
        success: false,
        message: Messages.INVALID_ID,
      });
    }

    if (!req.file) {
      return res.status(HttpStatusCode.BAD_REQUEST).json({
        success: false,
        message: validationMessages.LESSON_FILE_REQUIRED,
      });
    }

    const lesson = await Lesson.findById(lessonId);

    if (!lesson) {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        success: false,
        message: Messages.LESSON_NOT_FOUND,
      });
    }

    const ownership = await verifyModuleOwnership(lesson.moduleId, instructorId);

    if (ownership.error === "MODULE_NOT_FOUND") {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        success: false,
        message: Messages.LESSON_MODULE_NOT_FOUND,
      });
    }

    if (ownership.error === "UNAUTHORIZED") {
      return res.status(HttpStatusCode.FORBIDDEN).json({
        success: false,
        message: Messages.LESSON_UNAUTHORIZED,
      });
    }

    const fileValidationError = validateLessonFileFormat(
      lesson.format,
      fieldName,
    );

    if (fileValidationError) {
      return res.status(HttpStatusCode.BAD_REQUEST).json({
        success: false,
        message: fileValidationError,
      });
    }

    if (fieldName === "slides") {
      const slides = await uploadLessonFile(req.file, "slides");
      lesson.slidesUrl = slides.url;
      lesson.slidesPublicId = slides.publicId;
      lesson.videoUrl = slides.url;
    } else {
      const resource = await uploadLessonFile(req.file, "resource");

      if (
        lesson.resourceUrl &&
        lesson.resourcePublicId &&
        !lesson.resources.some(
          (existingResource) =>
            existingResource.publicId === lesson.resourcePublicId,
        )
      ) {
        lesson.resources.push({
          name: lesson.resourcePublicId.split("/").pop(),
          url: lesson.resourceUrl,
          publicId: lesson.resourcePublicId,
        });
      }

      lesson.resources.push({
        name: req.file.originalname,
        url: resource.url,
        publicId: resource.publicId,
      });
      lesson.videoUrl = lesson.resources[0]?.url || resource.url;
      lesson.resourceUrl = "";
      lesson.resourcePublicId = "";
    }

    const updatedLesson = await lesson.save();

    return res.status(HttpStatusCode.SUCCESS).json({
      success: true,
      message:
        fieldName === "slides"
          ? Messages.LESSON_SLIDES_UPLOADED
          : Messages.LESSON_RESOURCE_UPLOADED,
      data: updatedLesson,
    });
  } catch (error) {
    console.error("Lesson file upload failed:", error);
    return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: Messages.LESSON_UPLOAD_FAILED,
    });
  }
};

const uploadLessonSlides = (req, res) =>
  uploadLessonFileToLesson(req, res, "slides");

const uploadLessonResource = (req, res) =>
  uploadLessonFileToLesson(req, res, "resource");

const deleteLessonResource = async (req, res) => {
  try {
    const { lessonId, resourceId } = req.params;
    const instructorId = req.user?.userId;

    if (!instructorId) {
      return res.status(HttpStatusCode.UNAUTHORIZED).json({
        success: false,
        message: Messages.INSTRUCTOR_AUTH_REQUIRED,
      });
    }

    const lesson = await Lesson.findById(lessonId);

    if (!lesson) {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        success: false,
        message: Messages.LESSON_NOT_FOUND,
      });
    }

    const ownership = await verifyModuleOwnership(lesson.moduleId, instructorId);

    if (ownership.error === "MODULE_NOT_FOUND") {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        success: false,
        message: Messages.LESSON_MODULE_NOT_FOUND,
      });
    }

    if (ownership.error === "UNAUTHORIZED") {
      return res.status(HttpStatusCode.FORBIDDEN).json({
        success: false,
        message: Messages.LESSON_UNAUTHORIZED,
      });
    }

    const lessonResource = lesson.resources.find(
      (resource) =>
        resource._id.toString() === resourceId ||
        resource.publicId === resourceId,
    );
    const asset = lessonResource
      ? {
          publicId: lessonResource.publicId,
          remove: () => lesson.resources.pull(lessonResource._id),
        }
      : lesson.slidesPublicId === resourceId
        ? {
            publicId: lesson.slidesPublicId,
            remove: () => {
              lesson.slidesUrl = "";
              lesson.slidesPublicId = "";
              lesson.videoUrl = "";
            },
          }
        : lesson.resourcePublicId === resourceId
          ? {
              publicId: lesson.resourcePublicId,
              remove: () => {
                lesson.resourceUrl = "";
                lesson.resourcePublicId = "";
              },
            }
          : null;

    if (!asset) {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        success: false,
        message: Messages.LESSON_RESOURCE_NOT_FOUND,
      });
    }

    const deletionResult = await cloudinary.uploader.destroy(asset.publicId, {
      resource_type: "raw",
    });

    if (
      deletionResult.result !== "ok" &&
      deletionResult.result !== "not found"
    ) {
      console.error("Cloudinary lesson resource deletion failed:", deletionResult);
      return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: Messages.LESSON_RESOURCE_DELETE_FAILED,
      });
    }

    asset.remove();

    if (lesson.format === "resources") {
      lesson.videoUrl =
        lesson.resources[0]?.url || lesson.resourceUrl || "";
    }

    const updatedLesson = await lesson.save();

    return res.status(HttpStatusCode.SUCCESS).json({
      success: true,
      message: Messages.LESSON_RESOURCE_DELETED,
      data: updatedLesson,
    });
  } catch (error) {
    console.error("Lesson resource deletion failed:", error);
    return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: Messages.LESSON_RESOURCE_DELETE_FAILED,
    });
  }
};

// DELETE LESSON
const deleteLesson = async (req, res) => {
  try {
    const { lessonId } = req.params;
    const instructorId = req.user?.userId;

    if (!instructorId) {
      return res.status(HttpStatusCode.UNAUTHORIZED).json({
        success: false,
        message: Messages.INSTRUCTOR_AUTH_REQUIRED,
      });
    }

    if (!mongoose.Types.ObjectId.isValid(lessonId)) {
      return res.status(HttpStatusCode.BAD_REQUEST).json({
        success: false,
        message: Messages.INVALID_ID,
      });
    }

    const lesson = await Lesson.findById(lessonId);

    if (!lesson) {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        success: false,
        message: Messages.LESSON_NOT_FOUND,
      });
    }

    // Verify instructor ownership
    const result = await verifyModuleOwnership(lesson.moduleId, instructorId);

    if (result.error === "MODULE_NOT_FOUND") {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        success: false,
        message: Messages.LESSON_MODULE_NOT_FOUND,
      });
    }

    if (result.error === "UNAUTHORIZED") {
      return res.status(HttpStatusCode.FORBIDDEN).json({
        success: false,
        message: Messages.LESSON_UNAUTHORIZED,
      });
    }

    const moduleId = lesson.moduleId;
    const deletedOrder = lesson.order;

    // Delete lesson
    await Lesson.findByIdAndDelete(lessonId);

    // Reorder remaining lessons
    await Lesson.updateMany(
      {
        moduleId,
        order: { $gt: deletedOrder },
      },
      {
        $inc: { order: -1 },
      },
    );

    return res.status(HttpStatusCode.SUCCESS).json({
      success: true,
      message: Messages.LESSON_DELETED,
    });
  } catch (error) {
    return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: error.message,
    });
  }
};

const extractCloudinaryRawPublicId = (fileUrl) => {
  if (typeof fileUrl !== "string" || !fileUrl.includes("res.cloudinary.com")) {
    return "";
  }

  const match = fileUrl.match(/\/raw\/upload\/(?:v\d+\/)?(.+?)(?:\?.*)?$/);
  return match?.[1] ? decodeURIComponent(match[1]) : "";
};

const sanitizePdfFilename = (filename) => {
  const cleaned = String(filename || "lesson-resource.pdf")
    .replace(/["\r\n\\/]/g, "_")
    .trim();

  if (!cleaned) {
    return "lesson-resource.pdf";
  }

  return cleaned.toLowerCase().endsWith(".pdf") ? cleaned : `${cleaned}.pdf`;
};

const resolveLessonResource = (lesson, resourceId) => {
  const resources = Array.isArray(lesson.resources) ? lesson.resources : [];

  if (resourceId) {
    const matchedResource = resources.find(
      (resource) =>
        resource._id?.toString() === resourceId ||
        resource.publicId === resourceId,
    );

    if (matchedResource) {
      return {
        name: matchedResource.name,
        url: matchedResource.url,
        publicId: matchedResource.publicId,
      };
    }

    if (lesson.resourcePublicId === resourceId && lesson.resourceUrl) {
      return {
        name: lesson.title,
        url: lesson.resourceUrl,
        publicId: lesson.resourcePublicId,
      };
    }

    return null;
  }

  if (resources.length > 0) {
    return {
      name: resources[0].name,
      url: resources[0].url,
      publicId: resources[0].publicId,
    };
  }

  if (lesson.resourceUrl) {
    return {
      name: lesson.title,
      url: lesson.resourceUrl,
      publicId: lesson.resourcePublicId,
    };
  }

  if (lesson.format === "resources" && lesson.videoUrl) {
    return {
      name: lesson.title,
      url: lesson.videoUrl,
      publicId: extractCloudinaryRawPublicId(lesson.videoUrl),
    };
  }

  return null;
};

const getLessonResourceFile = async (req, res) => {
  try {
    const { lessonId } = req.params;
    const resourceId =
      typeof req.query.resourceId === "string" ? req.query.resourceId.trim() : "";

    if (!mongoose.Types.ObjectId.isValid(lessonId)) {
      return res.status(HttpStatusCode.BAD_REQUEST).json({
        success: false,
        message: Messages.INVALID_ID,
      });
    }

    const lesson = await Lesson.findById(lessonId);

    if (!lesson) {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        success: false,
        message: Messages.LESSON_NOT_FOUND,
      });
    }

    const resource = resolveLessonResource(lesson, resourceId);

    if (!resource || (!resource.url && !resource.publicId)) {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        success: false,
        message: Messages.LESSON_RESOURCE_NOT_FOUND,
      });
    }

    const publicId =
      resource.publicId || extractCloudinaryRawPublicId(resource.url);
    const upstreamUrl = publicId
      ? cloudinary.utils.private_download_url(publicId, "", {
          resource_type: "raw",
          type: "upload",
        })
      : resource.url;

    const upstreamResponse = await fetch(upstreamUrl);

    if (!upstreamResponse.ok) {
      console.error(
        "Lesson PDF fetch failed:",
        upstreamResponse.status,
        upstreamResponse.statusText,
      );
      return res.status(HttpStatusCode.BAD_GATEWAY || 502).json({
        success: false,
        message: "Unable to load lesson PDF",
      });
    }

    const pdfBuffer = Buffer.from(await upstreamResponse.arrayBuffer());
    const filename = sanitizePdfFilename(resource.name || lesson.title);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `inline; filename="${filename}"`);
    res.setHeader("Cache-Control", "private, max-age=300");

    return res.status(HttpStatusCode.SUCCESS).send(pdfBuffer);
  } catch (error) {
    console.error("Failed to serve lesson resource PDF:", error);
    return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: "Unable to load lesson PDF",
    });
  }
};

// EXPORT CONTROLLERS
export {
  createLesson,
  getLessonsByModule,
  getLessonById,
  getLessonResourceFile,
  updateLesson,
  uploadLessonSlides,
  uploadLessonResource,
  deleteLessonResource,
  deleteLesson,
};
