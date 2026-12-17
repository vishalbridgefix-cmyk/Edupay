import express from "express";

import {
  isAuthenticated,
  instructorMiddleware,
  learnerMiddleware,
} from "../middleware/authMiddleware.js";

import {
  validateCreateAssignment,
  validateUpdateAssignment,
  validateAssignmentFile,
} from "../validations/assignment.validation.js";

import * as assignmentController from "../controllers/assignment.controller.js";

import {
  uploadAssignmentFile as uploadAssignmentFileMiddleware,
} from "../middleware/multer.js";
const instructorRouter = express.Router();
const learnerRouter = express.Router();

learnerRouter.get(
  "/",
  isAuthenticated,
  learnerMiddleware,
  assignmentController.getLearnerAssignments,
);

instructorRouter.post(
  "/modules/:moduleId",
  isAuthenticated,
  instructorMiddleware,
  validateCreateAssignment,
  assignmentController.createAssignment,
);

instructorRouter.get(
  "/modules/:moduleId",
  isAuthenticated,
  assignmentController.getAssignmentsByModule,
);

instructorRouter.get(
  "/:assignmentId",
  isAuthenticated,
  assignmentController.getAssignmentById,
);

instructorRouter.put(
  "/:assignmentId/grading",
  isAuthenticated,
  instructorMiddleware,
  assignmentController.updateAssignmentGrading,
);

instructorRouter.put(
  "/:assignmentId",
  isAuthenticated,
  instructorMiddleware,
  validateUpdateAssignment,
  assignmentController.updateAssignment,
);

instructorRouter.delete(
  "/:assignmentId",
  isAuthenticated,
  instructorMiddleware,
  assignmentController.deleteAssignment,
);
instructorRouter.post(
  "/:assignmentId/upload",
  isAuthenticated,
  instructorMiddleware,
  uploadAssignmentFileMiddleware,
  validateAssignmentFile,
  assignmentController.uploadAssignmentFile,
);
export default instructorRouter;
export { learnerRouter as assignmentRoutes };
