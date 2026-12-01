import express from "express";

import {
  createAssignment,
  getAssignmentsByModule,
  getAssignmentById,
} from "../controllers/assignment.controller.js";

import {
  isAuthenticated,
  instructorMiddleware,
} from "../middleware/authMiddleware.js";

import { validateCreateAssignment } from "../validations/assignment.validation.js";

const router = express.Router();

router.post(
  "/modules/:moduleId",
  isAuthenticated,
  instructorMiddleware,
  validateCreateAssignment,
  createAssignment,
);

router.get(
  "/modules/:moduleId",
  isAuthenticated,
  getAssignmentsByModule,
);

router.get("/:assignmentId", isAuthenticated, getAssignmentById);

export default router;
