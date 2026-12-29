import mongoose from "mongoose";

import Enrollment from "../models/enrollment.model.js";
import Certificate from "../models/certificate.model.js";
import Course from "../models/course.model.js";
import Module from "../models/module.model.js";
import Lesson from "../models/lesson.model.js";
import { HttpStatusCode } from "../constants/httpStatus.js";
import { Messages } from "../constants/messages.js";

const getCourseProgress = async (learnerId, courseId) => {
  const enrollment = await Enrollment.findOne({
    learner: learnerId,
    course: courseId,
  });

  if (!enrollment) {
    return null;
  }

  const modules = await Module.find({ courseId }).select("_id");
  const moduleIds = modules.map((module) => module._id);
  const totalLessons = await Lesson.countDocuments({
    moduleId: { $in: moduleIds },
  });

  // Get unique completed lesson IDs from enrollment
  const completedLessonIds = [
    ...new Set(
      (enrollment.completedLessons || []).map((lessonId) => String(lessonId)),
    ),
  ];

  // Calculate progress percentage
  const progress = totalLessons
    ? Math.min(
        100,
        Math.round((completedLessonIds.length / totalLessons) * 100),
      )
    : 0;

  return {
    enrollment,
    completedLessonIds,
    completedLessons: completedLessonIds.length,
    totalLessons,
    progress,
  };
};

export const getLearnerCourseProgress = async (req, res) => {
  try {
    const learnerId = req.user?.userId;
    const { courseId } = req.params;

    if (
      !mongoose.Types.ObjectId.isValid(learnerId) ||
      !mongoose.Types.ObjectId.isValid(courseId)
    ) {
      return res.status(HttpStatusCode.BAD_REQUEST).json({
        success: false,
        message: Messages.INVALID_LEARNER_OR_COURSE_ID,
      });
    }

    const result = await getCourseProgress(learnerId, courseId);
    if (!result) {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        success: false,
        message: Messages.ENROLLMENT_NOT_FOUND,
      });
    }

    return res.status(HttpStatusCode.SUCCESS).json({
      success: true,
      message: Messages.COURSE_PROGRESS_FETCHED,
      data: {
        completedLessonIds: result.completedLessonIds,
        completedLessons: result.completedLessons,
        totalLessons: result.totalLessons,
        progress: result.progress,
        status: result.enrollment.status,
      },
    });
  } catch (error) {
    console.error("Get learner course progress failed:", error);
    return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: Messages.INTERNAL_SERVER_ERROR,
    });
  }
};

export const markLessonCompleted = async (req, res) => {
  try {
    const learnerId = req.user?.userId;
    const { courseId, lessonId } = req.params;

    if (
      !mongoose.Types.ObjectId.isValid(learnerId) ||
      !mongoose.Types.ObjectId.isValid(courseId) ||
      !mongoose.Types.ObjectId.isValid(lessonId)
    ) {
      return res.status(HttpStatusCode.BAD_REQUEST).json({
        success: false,
        message: Messages.INVALID_LEARNER_COURSE_OR_LESSON_ID,
      });
    }

    const enrollment = await Enrollment.findOne({
      learner: learnerId,
      course: courseId,
    });
    if (!enrollment) {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        success: false,
        message: Messages.ENROLLMENT_NOT_FOUND,
      });
    }

    const lesson = await Lesson.findById(lessonId).select("moduleId");
    if (!lesson) {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        success: false,
        message: Messages.LESSON_NOT_FOUND,
      });
    }

    const moduleRecord = await Module.findOne({
      _id: lesson.moduleId,
      courseId,
    });
    if (!moduleRecord) {
      return res.status(HttpStatusCode.BAD_REQUEST).json({
        success: false,
        message: Messages.LESSON_NOT_IN_COURSE,
      });
    }

    await Enrollment.updateOne(
      { _id: enrollment._id },
      { $addToSet: { completedLessons: lessonId } },
    );

    const result = await getCourseProgress(learnerId, courseId);
    const status =
      result.totalLessons > 0 &&
      result.completedLessons >= result.totalLessons
        ? "Completed"
        : "In Progress";

    await Enrollment.updateOne(
      { _id: enrollment._id },
      { $set: { status } },
    );

    if (status === "Completed") {
      const course = await Course.findById(courseId).select("title");

      await Certificate.updateOne(
        { learner: learnerId, course: courseId },
        {
          $setOnInsert: {
            learner: learnerId,
            course: courseId,
            courseName: course?.title || "Completed course",
            issueDate: new Date(),
          },
        },
        { upsert: true },
      );
    }

    return res.status(HttpStatusCode.SUCCESS).json({
      success: true,
      message:
        status === "Completed"
          ? Messages.LESSON_AND_COURSE_COMPLETED
          : Messages.LESSON_MARKED_COMPLETED,
      data: {
        completedLessonIds: result.completedLessonIds,
        completedLessons: result.completedLessons,
        totalLessons: result.totalLessons,
        progress:
          status === "Completed" && result.totalLessons > 0
            ? 100
            : result.progress,
        status,
      },
    });
  } catch (error) {
    console.error("Mark lesson completed failed:", error);
    return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: Messages.INTERNAL_SERVER_ERROR,
    });
  }
};
