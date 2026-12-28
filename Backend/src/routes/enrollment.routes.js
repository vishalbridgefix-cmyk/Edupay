
import express from "express";
import {
  createEnrollment,
  markLessonCompleted,
} from "../controllers/enrollment.controller.js";
import {
  isAuthenticated,
  learnerMiddleware,
} from "../middleware/authMiddleware.js";
import { validateCreateEnrollment } from "../validations/enrollment.validation.js";

const router = express.Router();

router.post(
  "/",
  isAuthenticated,
  learnerMiddleware,
  validateCreateEnrollment,
  createEnrollment,
);

router.patch(
  "/:courseId/lessons/:lessonId/complete",
  isAuthenticated,
  learnerMiddleware,
  markLessonCompleted,
);

export default router;
