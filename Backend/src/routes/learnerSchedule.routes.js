import express from "express";

import {
  createLearnerSchedule,
  getLearnerSchedules,
  getLearnerScheduleById,
  updateLearnerSchedule,
  deleteLearnerSchedule,
} from "../controllers/learnerSchedule.controller.js";
import {
  validateCreateLearnerSchedule,
  validateUpdateLearnerSchedule,
} from "../validations/learnerSchedule.validation.js";
import {
  isAuthenticated,
  learnerMiddleware,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.post(
  "/",
  isAuthenticated,
  learnerMiddleware,
  validateCreateLearnerSchedule,
  createLearnerSchedule,
);

router.get(
  "/",
  isAuthenticated,
  learnerMiddleware,
  getLearnerSchedules,
);

router.get(
  "/:sessionId",
  isAuthenticated,
  learnerMiddleware,
  getLearnerScheduleById,
);

router.patch(
  "/:sessionId",
  isAuthenticated,
  learnerMiddleware,
  validateUpdateLearnerSchedule,
  updateLearnerSchedule,
);

router.delete(
  "/:sessionId",
  isAuthenticated,
  learnerMiddleware,
  deleteLearnerSchedule,
);

export default router;
