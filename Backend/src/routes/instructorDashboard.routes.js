import express from "express";
import { getInstructorDashboard } from "../controllers/instructorDashboard.controller.js";
import {
  isAuthenticated,
  instructorMiddleware,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", isAuthenticated, instructorMiddleware, getInstructorDashboard);

export default router;
