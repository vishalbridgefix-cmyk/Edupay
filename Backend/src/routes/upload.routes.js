import express from "express";

import upload from "../middleware/multer.js";
import { isAuthenticated } from "../middleware/authMiddleware.js";

import {
  uploadImage,
  uploadCourseThumbnail,
} from "../controllers/upload.controller.js";

const router = express.Router();

// Profile Image Upload
router.post(
  "/image",
  isAuthenticated,
  upload.single("image"),
  uploadImage,
);

// Course Thumbnail Upload
router.post(
  "/course-thumbnail",
  isAuthenticated,
  upload.single("thumbnail"),
  uploadCourseThumbnail,
);

export default router;
