import express from "express";

import {
  getLearnerCertificateById,
  getLearnerCertificates,
} from "../controllers/certificate.controller.js";
import { validateCertificateId } from "../validations/certificate.validation.js";
import {
  isAuthenticated,
  learnerMiddleware,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.get(
  "/",
  isAuthenticated,
  learnerMiddleware,
  getLearnerCertificates,
);

router.get(
  "/:certificateId",
  isAuthenticated,
  learnerMiddleware,
  validateCertificateId,
  getLearnerCertificateById,
);

export default router;
