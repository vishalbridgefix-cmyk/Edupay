import express from "express";

import courseRoutes from "./course.routes.js";
import userRoutes from "./user.routes.js";
import authRoutes from "./auth.routes.js";
import moduleRoutes from "./module.routes.js";

import uploadRoutes from './upload.routes.js'
import lessonRoutes from './lesson.routes.js'
<<<<<<< HEAD
import learnerDashboardRoutes from './learnerDashboard.routes.js'
import enrollmentRoutes from "./enrollment.routes.js";
=======
import assignmentRoutes from './assignment.routes.js'
>>>>>>> 8242b6b8e86dcb80781a61b9bfa54a6bfe9c44ee


const router = express.Router();

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/upload", uploadRoutes);
router.use("/learner/enrollment", enrollmentRoutes);
router.use("/learner/dashboard", learnerDashboardRoutes);
router.use("/instructor/courses", courseRoutes);
router.use("/instructor/modules", moduleRoutes);
router.use("/instructor/lessons", lessonRoutes);
router.use("/instructor/assignments", assignmentRoutes);

<<<<<<< HEAD
=======
router.use("/upload", uploadRoutes);
>>>>>>> 8242b6b8e86dcb80781a61b9bfa54a6bfe9c44ee

export default router;
