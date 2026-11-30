import express from "express";
import {
  isAuthenticated,
  instructorMiddleware,
} from "../middleware/authMiddleware.js";

import {
  validateUpdateAssignment, validateUpdateAssignmentStatus
} from "../validations/assignment.validation.js";

import * as assignmentController from "../controllers/assignment.controller.js";

const router = express.Router();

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
