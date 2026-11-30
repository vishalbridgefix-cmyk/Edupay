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

// CREATE ASSIGNMENT
router.post(
  "/modules/:moduleId",
  isAuthenticated,
  instructorMiddleware,
  validateCreateAssignment,
  createAssignment,
);

// GET ALL ASSIGNMENTS BY MODULE ID
router.get(
  "/modules/:moduleId",
  isAuthenticated,
  getAssignmentsByModule,
);

// GET ASSIGNMENT BY ID
router.get("/:assignmentId", isAuthenticated, getAssignmentById);

export default router;
