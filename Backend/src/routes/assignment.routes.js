import express from "express";

import {
  isAuthenticated,
  instructorMiddleware,
} from "../middleware/authMiddleware.js";

import {
  validateCreateAssignment,
  validateUpdateAssignment,
  validateUpdateAssignmentStatus,
} from "../validations/assignment.validation.js";

import * as assignmentController from "../controllers/assignment.controller.js";

const router = express.Router();

router.post(
  "/modules/:moduleId",
  isAuthenticated,
  instructorMiddleware,
  validateCreateAssignment,
  assignmentController.createAssignment,
);

router.get(
  "/modules/:moduleId",
  isAuthenticated,
  assignmentController.getAssignmentsByModule,
);

router.get(
  "/:assignmentId",
  isAuthenticated,
  assignmentController.getAssignmentById,
);

router.put(
  "/:assignmentId",
  isAuthenticated,
  instructorMiddleware,
  validateUpdateAssignment,
  assignmentController.updateAssignment,
);

router.patch(
  "/status/:assignmentId",
  isAuthenticated,
  instructorMiddleware,
  validateUpdateAssignmentStatus,
  assignmentController.updateAssignmentStatus,
);

router.delete(
  "/:assignmentId",
  isAuthenticated,
  instructorMiddleware,
  assignmentController.deleteAssignment,
);

export default router;
