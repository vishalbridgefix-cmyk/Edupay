import express from "express";

import {
  getLearnerCourseProgress,
  markLessonCompleted,
} from "../controllers/courseCompletion.controller.js";
import {
  isAuthenticated,
  learnerMiddleware,
} from "../middleware/authMiddleware.js";
import {
  validateCourseProgressParams,
  validateMarkLessonCompletedParams,
} from "../validations/courseCompletion.validation.js";

const router = express.Router();

router.get(
  "/courses/:courseId/progress",
  isAuthenticated,
  learnerMiddleware,
  validateCourseProgressParams,
  getLearnerCourseProgress,
);

router.post(
  "/courses/:courseId/lessons/:lessonId/complete",
  isAuthenticated,
  learnerMiddleware,
  validateMarkLessonCompletedParams,
  markLessonCompleted,
);

export default router;
