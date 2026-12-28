import mongoose from "mongoose";
import Course from "../models/course.model.js";
import Enrollment from "../models/enrollment.model.js";
import Module from "../models/module.model.js";
import Lesson from "../models/lesson.model.js";
import moment from "moment";

const getTimeAgo = (date) => {
  const minutes = Math.floor((Date.now() - new Date(date).getTime()) / 60000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours > 1 ? "s" : ""} ago`;

  const days = Math.floor(hours / 24);
  return `${days} day${days > 1 ? "s" : ""} ago`;
};

export const getInstructorDashboard = async (req, res) => {
  try {
    const instructorId = req.user?.userId;

    if (!mongoose.Types.ObjectId.isValid(instructorId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid instructor ID",
      });
    }

    // Get instructor courses
    const courses = await Course.find({
      instructor: instructorId,
    }).select("_id title price status");

    const courseIds = courses.map((course) => course._id);
    const publishedCourses = courses.filter(
      (course) => course.status === "Published",
    );

    // Get enrollments for instructor courses
    const enrollments = courseIds.length
      ? await Enrollment.find({
          course: { $in: courseIds },
        })
          .populate("course", "title price")
          .populate("learner", "fullName")
          .sort({ createdAt: -1 })
      : [];

    // Calculate total unique learners
    const uniqueLearners = new Set(
      enrollments
        .filter((item) => item.learner?._id)
        .map((item) => String(item.learner._id)),
    );

    // Calculate monthly enrollment data for the last 12 months
    const monthlyData = Array.from({ length: 12 }, (_, index) => {
      const monthDate = moment().subtract(11 - index, "months");

      return {
        key: monthDate.format("YYYY-MM"),
        month: monthDate.format("MMM"),
        enrollment: 0,
        completion: 0,
      };
    });

    const monthlyMap = new Map(monthlyData.map((item) => [item.key, item]));

    enrollments.forEach((enrollment) => {
      const key = moment(enrollment.createdAt).format("YYYY-MM");
      const month = monthlyMap.get(key);

      if (month) {
        month.enrollment += 1;
      }
    });

    // Calculate current month earnings
    const startOfMonth = moment().startOf("month");

    const currentMonthEnrollments = enrollments.filter((item) =>
      moment(item.createdAt).isSameOrAfter(startOfMonth),
    );

    const monthlyGrossRevenue = currentMonthEnrollments.reduce(
      (total, item) => total + (item.course?.price || 0),
      0,
    );

    const monthlyEarnings = monthlyGrossRevenue * 0.9;

    // Get module and lesson counts for course completion
    const modules = courseIds.length
      ? await Module.find({ courseId: { $in: courseIds } }).select(
          "_id courseId",
        )
      : [];

    const moduleIds = modules.map((module) => module._id);

    const lessons = moduleIds.length
      ? await Lesson.find({ moduleId: { $in: moduleIds } }).select(
          "_id moduleId",
        )
      : [];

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

    // Calculate top performing courses
    const courseStats = courses.map((course) => {
      const courseEnrollments = enrollments.filter(
        (item) => String(item.course?._id) === String(course._id),
      );

      const totalLessons = lessonCountMap.get(String(course._id)) || 0;

      const totalProgress = courseEnrollments.reduce((total, item) => {
        if (item.status === "Completed") return total + 100;

        return (
          total +
          (totalLessons
            ? (item.completedLessons.length / totalLessons) * 100
            : 0)
        );
      }, 0);

      const averageCompletion = courseEnrollments.length
        ? Math.round(totalProgress / courseEnrollments.length)
        : 0;

      const grossRevenue = courseEnrollments.reduce(
        (total, item) => total + (item.course?.price || 0),
        0,
      );

      return {
        name: course.title,
        enrollments: courseEnrollments.length,
        rating: "N/A",
        completion: `${averageCompletion}%`,
        revenue: `₹${Math.round(grossRevenue)}`,
      };
    });

    courseStats.sort((a, b) => b.enrollments - a.enrollments);

    // Get recent enrollment activities
    const recentActivities = enrollments.slice(0, 5).map((item) => ({
      title: `New enrollment - ${item.course?.title || "Course"}`,
      time: getTimeAgo(item.createdAt),
      color: "bg-green-500",
    }));

    return res.status(200).json({
      success: true,
      data: {
        stats: [
          {
            title: "Total learners",
            value: uniqueLearners.size,
            change: "Unique enrolled learners",
            icon: "Users",
            color: "text-green-600",
          },
          {
            title: "Published courses",
            value: publishedCourses.length,
            change: "Currently published",
            icon: "BookOpen",
            color: "text-violet-600",
          },
          {
            title: "Course rating",
            value: "N/A",
            change: "Rating data unavailable",
            icon: "Star",
            color: "text-orange-500",
          },
          {
            title: "Monthly earnings",
            value: `₹${Math.round(monthlyEarnings)}`,
            change: "After 10% platform commission",
            icon: "DollarSign",
            color: "text-green-600",
          },
        ],

        learnerEngagement: {
          months: monthlyData.map((item) => item.month),
          enrollment: monthlyData.map((item) => item.enrollment),
          completion: monthlyData.map((item) => item.completion),
          completionTrackingAvailable: false,
        },

        recentActivities,

        topCourses: courseStats.slice(0, 3),
      },
    });
  } catch (error) {
    console.error("Instructor dashboard error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch instructor dashboard data",
    });
  }
};
