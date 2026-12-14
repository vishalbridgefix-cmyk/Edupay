import express from "express";
import { createEnrollment } from "../controllers/enrollment.controller.js";
import {
  isAuthenticated,
  learnerMiddleware,
} from "../middleware/authMiddleware.js";
import { validateCreateEnrollment } from "../validations/enrollment.validation.js";

const router = express.Router();

router.post(
  "/",
  isAuthenticated,
  learnerMiddleware,
  validateCreateEnrollment,
  createEnrollment,
);

export default router;