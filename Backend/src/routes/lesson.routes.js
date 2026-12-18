import express from "express";
import * as lessonController from "../controllers/lesson.controller.js";
import {
    isAuthenticated,
    instructorMiddleware
} from "../middleware/authMiddleware.js";
import {
    uploadLessonResource,
    uploadLessonSlides,
} from "../middleware/multer.js";
import {
    validateLessonResourceFile,
    validateLessonSlidesFile,
    validateDeleteLessonResource,
} from "../validations/lesson.validation.js";

const router = express.Router();

// Create Lesson
router.post(
    "/:moduleId",
    isAuthenticated,
    instructorMiddleware,
    lessonController.createLesson
);

// Get All Lessons By Module ID
router.get(
    "/module/:moduleId",
    lessonController.getLessonsByModule
);

// Get Lesson By ID
router.get(
    "/getLesson/:lessonId",
    lessonController.getLessonById
);

// Stream Lesson PDF Resource
router.get(
    "/:lessonId/resource",
    lessonController.getLessonResourceFile
);

// Upload lesson slides
router.post(
    "/:lessonId/upload-slides",
    isAuthenticated,
    instructorMiddleware,
    uploadLessonSlides,
    validateLessonSlidesFile,
    lessonController.uploadLessonSlides
);

// Upload lesson resource
router.post(
    "/:lessonId/upload-resource",
    isAuthenticated,
    instructorMiddleware,
    uploadLessonResource,
    validateLessonResourceFile,
    lessonController.uploadLessonResource
);

// Delete a lesson resource by its Cloudinary public ID
router.delete(
    "/:lessonId/resources/:resourceId",
    isAuthenticated,
    instructorMiddleware,
    validateDeleteLessonResource,
    lessonController.deleteLessonResource
);

// Update Lesson
router.patch(
    "/:lessonId",
    isAuthenticated,
    instructorMiddleware,
    lessonController.updateLesson
);

// Delete Lesson
router.delete(
    "/:lessonId",
    isAuthenticated,
    instructorMiddleware,
    lessonController.deleteLesson
);

export default router;
