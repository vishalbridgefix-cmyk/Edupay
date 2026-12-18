import express from "express";

import {
  createLearningActivity,
  getLearningActivities,
  getLearningActivityStats,
} from "../controllers/learningActivity.controller.js";
import { validateCreateLearningActivity } from "../validations/learningActivity.validation.js";
import {
  isAuthenticated,
  learnerMiddleware,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.post(
  "/",
  isAuthenticated,
  learnerMiddleware,
  validateCreateLearningActivity,
  createLearningActivity,
);

router.get(
  "/",
  isAuthenticated,
  learnerMiddleware,
  getLearningActivities,
);

router.get(
  "/stats",
  isAuthenticated,
  learnerMiddleware,
  getLearningActivityStats,
);

export default router;
