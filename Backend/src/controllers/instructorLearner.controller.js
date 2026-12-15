import mongoose from "mongoose";
import Enrollment from "../models/enrollment.model.js";
import LearningActivity from "../models/learningActivity.model.js";
import Course from "../models/course.model.js";
import Module from "../models/module.model.js";
import Lesson from "../models/lesson.model.js";
import { HttpStatusCode } from "../constants/httpStatus.js";
import { Messages } from "../constants/messages.js";

export const getInstructorLearners = async (req, res) => {
  try {
    const instructorId = req.user?.userId;

    if (!instructorId || !mongoose.Types.ObjectId.isValid(instructorId)) {
      return res.status(HttpStatusCode.UNAUTHORIZED).json({
        success: false,
        message: Messages.INSTRUCTOR_ID_NOT_FOUND,
      });
    }

    const courses = await Course.find({
      instructor: instructorId,
    }).select("_id title");

    const courseIds = courses.map((course) => course._id);

    const enrollments = await Enrollment.find({
      course: { $in: courseIds },
    })
      .populate("learner", "fullName email")
      .populate("course", "title");

    // Keep only valid learner and course records
    const validEnrollments = enrollments.filter(
      (item) => item.learner && item.course,
    );

    // Get unique learner IDs for learner-level statistics
    const learnerIds = [
      ...new Set(validEnrollments.map((item) => String(item.learner._id))),
    ];

    const totalLearners = learnerIds.length;

    // Fetch latest learning activity of each learner
    const activities = await LearningActivity.find({
      learner: { $in: learnerIds },
    }).sort({ activityDate: -1 });

    const activityMap = new Map();

    activities.forEach((activity) => {
      const learnerId = String(activity.learner);

      if (!activityMap.has(learnerId)) {
        activityMap.set(learnerId, activity.activityDate);
      }
    });

    // Get enrolled course IDs
    const enrolledCourseIds = [
      ...new Set(validEnrollments.map((item) => String(item.course._id))),
    ].map((id) => new mongoose.Types.ObjectId(id));

    // Fetch modules and lessons for enrolled courses
    const modules = await Module.find({
      courseId: { $in: enrolledCourseIds },
    }).select("_id courseId");

    const moduleIds = modules.map((item) => item._id);

    const lessons = await Lesson.find({
      moduleId: { $in: moduleIds },
    }).select("_id moduleId");

    // Calculate total lessons for each course
    const lessonCountMap = new Map();

    modules.forEach((module) => {
      lessonCountMap.set(String(module.courseId), 0);
    });

    const moduleCourseMap = new Map(
      modules.map((module) => [String(module._id), String(module.courseId)]),
    );

    lessons.forEach((lesson) => {
      const courseId = moduleCourseMap.get(String(lesson.moduleId));

      if (courseId) {
        lessonCountMap.set(courseId, (lessonCountMap.get(courseId) || 0) + 1);
      }
    });

    // Calculate active and at-risk learners uniquely
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    let activeCount = 0;
    let atRiskCount = 0;

    learnerIds.forEach((learnerId) => {
      const lastActive = activityMap.get(learnerId);

      if (lastActive && new Date(lastActive) >= sevenDaysAgo) {
        activeCount++;
      } else {
        atRiskCount++;
      }
    });

    // Create one row for each learner-course enrollment
    let totalProgress = 0;

    const learners = validEnrollments.map((item) => {
      const learnerId = String(item.learner._id);
      const courseId = String(item.course._id);

      const lastActive = activityMap.get(learnerId) || null;
      const isActive = lastActive && new Date(lastActive) >= sevenDaysAgo;

      const totalLessons = lessonCountMap.get(courseId) || 0;
      const completedLessons = item.completedLessons?.length || 0;

      const progress =
        item.status === "Completed"
          ? 100
          : totalLessons
            ? Math.min(100, Math.round((completedLessons / totalLessons) * 100))
            : 0;

      totalProgress += progress;

      return {
        id: String(item._id),
        learnerId,
        name: item.learner.fullName,
        email: item.learner.email,
        courseId,
        course: item.course.title,
        progress,
        lastActive,
        status: isActive ? "Active" : "At risk",
      };
    });

    // Average progress across all enrolled courses
    const averageProgress = learners.length
      ? Math.round(totalProgress / learners.length)
      : 0;

    return res.status(HttpStatusCode.SUCCESS).json({
      success: true,
      message: "Instructor learners fetched successfully",
      data: {
        learners,
        stats: [
          {
            title: "Total learners",
            value: totalLearners,
            change: "Enrolled in your courses",
            icon: "Users",
            color: "text-green-600",
          },
          {
            title: "Active this week",
            value: activeCount,
            change: "Active in last 7 days",
            icon: "Users",
            color: "text-green-600",
          },
          {
            title: "At risk",
            value: atRiskCount,
            change: "Needs attention",
            icon: "Star",
            color: "text-orange-500",
          },
          {
            title: "Avg. completion",
            value: `${averageProgress}%`,
            change: "Across enrolled courses",
            icon: "BookOpen",
            color: "text-violet-600",
          }, 
        ],
      },
    });
  } catch (error) {
    console.error("Get Instructor Learners Error:", error);

    return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: Messages.INTERNAL_SERVER_ERROR,
    });
  }
};
