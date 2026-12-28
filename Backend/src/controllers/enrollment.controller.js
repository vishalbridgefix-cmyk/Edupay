
import Course from "../models/course.model.js";
import Enrollment from "../models/enrollment.model.js";
import Module from "../models/module.model.js";
import Lesson from "../models/lesson.model.js";
import { HttpStatusCode } from "../constants/httpStatus.js";
import { Messages } from "../constants/messages.js";

export const createEnrollment = async (req, res) => {
  try {
    const learnerId = req.user?.userId;
    const { course: courseId, paymentMethod } = req.body;

    const course = await Course.findOne({
      _id: courseId,
      status: "Published",
    }).select("_id");

    if (!course) {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        success: false,
        message: Messages.ENROLLMENT_COURSE_NOT_FOUND,
      });
    }

    const existingEnrollment = await Enrollment.findOne({
      learner: learnerId,
      course: courseId,
    });

    if (existingEnrollment) {
      return res.status(HttpStatusCode.CONFLICT).json({
        success: false,
        message: Messages.ENROLLMENT_ALREADY_EXISTS,
      });
    }

    const enrollment = await Enrollment.create({
      learner: learnerId,
      course: courseId,
      paymentMethod,
    });

    return res.status(HttpStatusCode.CREATED).json({
      success: true,
      message: Messages.ENROLLMENT_CREATED,
      data: enrollment,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(HttpStatusCode.CONFLICT).json({
        success: false,
        message: Messages.ENROLLMENT_ALREADY_EXISTS,
      });
    }

    console.error("Create enrollment failed:", error);

    return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: Messages.ENROLLMENT_FAILED,
    });
  }
};

export const markLessonCompleted = async (req, res) => {
  try {
    const learnerId = req.user?.userId;
    const { courseId, lessonId } = req.params;

    const lesson = await Lesson.findById(lessonId);

    if (!lesson) {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        success: false,
        message: "Lesson not found.",
      });
    }

    const module = await Module.findOne({
      _id: lesson.moduleId,
      courseId,
    });

    if (!module) {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        success: false,
        message: "Lesson does not belong to this course.",
      });
    }

    const enrollment = await Enrollment.findOne({
      learner: learnerId,
      course: courseId,
    });

    if (!enrollment) {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        success: false,
        message: "Enrollment not found.",
      });
    }

    const alreadyCompleted = enrollment.completedLessons.some(
      (id) => id.toString() === lessonId,
    );

    if (!alreadyCompleted) {
      enrollment.completedLessons.push(lesson._id);

      enrollment.lessonCompletions.push({
        lesson: lesson._id,
        completedAt: new Date(),
      });
    }

    const modules = await Module.find({ courseId }).select("_id");
    const moduleIds = modules.map((item) => item._id);

    const totalLessons = await Lesson.countDocuments({
      moduleId: { $in: moduleIds },
    });

    if (
      totalLessons > 0 &&
      enrollment.completedLessons.length >= totalLessons
    ) {
      enrollment.status = "Completed";
    } else {
      enrollment.status = "In Progress";
    }

    await enrollment.save();

    return res.status(HttpStatusCode.OK).json({
      success: true,
      message: "Lesson marked as completed.",
      data: {
        completedLessons: enrollment.completedLessons,
        lessonCompletions: enrollment.lessonCompletions,
        totalLessons,
        completionPercentage:
          totalLessons > 0
            ? Math.round(
                (enrollment.completedLessons.length / totalLessons) * 100,
              )
            : 0,
        status: enrollment.status,
      },
    });
  } catch (error) {
    console.error("Mark lesson completed failed:", error);

    return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: "Failed to mark lesson as completed.",
    });
  }
};
