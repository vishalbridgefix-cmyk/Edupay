import express from "express";
import { getInstructorLearners } from "../controllers/instructorLearner.controller.js";
import {
  isAuthenticated,
  instructorMiddleware,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.get(
  "/",
  isAuthenticated,
  instructorMiddleware,
  getInstructorLearners
);

export default router;
