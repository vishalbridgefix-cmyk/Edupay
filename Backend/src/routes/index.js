import express from "express";

import courseRoutes from "./course.routes.js";
import userRoutes from "./user.routes.js";
import authRoutes from "./auth.routes.js";
import moduleRoutes from "./module.routes.js";
import instructorLearnerRoutes from "./instructorLearner.routes.js";
import instructorEarningsRoutes from "./instructorEarnings.routes.js";

import uploadRoutes from "./upload.routes.js";
import lessonRoutes from "./lesson.routes.js";
import learnerDashboardRoutes from "./learnerDashboard.routes.js";
import learnerScheduleRoutes from "./learnerSchedule.routes.js";
import courseCompletionRoutes from "./courseCompletion.routes.js";
import learningActivityRoutes from "./learningActivity.routes.js";
import certificateRoutes from "./certificate.routes.js";
import enrollmentRoutes from "./enrollment.routes.js";
import instructorAssignmentRoutes, {
  assignmentRoutes,
} from "./assignment.routes.js";
import messageRoutes from "./message.routes.js";
import notificationRoutes from "./notification.routes.js";


const router = express.Router();

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/upload", uploadRoutes);
router.use("/learner/enrollment", enrollmentRoutes);
router.use("/learner/dashboard", learnerDashboardRoutes);
router.use("/learner/schedule", learnerScheduleRoutes);
router.use("/learner", courseCompletionRoutes);
router.use("/learner/learning-activity", learningActivityRoutes);
router.use("/learner/certificates", certificateRoutes);
router.use("/learner/assignments", assignmentRoutes);
router.use("/instructor/courses", courseRoutes);
router.use("/instructor/modules", moduleRoutes);
router.use("/instructor/lessons", lessonRoutes);
router.use("/instructor/assignments", instructorAssignmentRoutes);
router.use("/instructor/learners", instructorLearnerRoutes);
router.use("/messages", messageRoutes);
router.use("/notifications", notificationRoutes);
router.use("/instructor/earnings", instructorEarningsRoutes);

export default router;
