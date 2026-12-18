import express from "express";
import { getInstructorEarnings } from "../controllers/instructorEarnings.controller.js";
import {
  isAuthenticated,
  instructorMiddleware,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", isAuthenticated, instructorMiddleware, getInstructorEarnings);

export default router;
