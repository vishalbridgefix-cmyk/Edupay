
import Course from "../models/course.model.js";
import Enrollment from "../models/enrollment.model.js";
import Module from "../models/module.model.js";
import Lesson from "../models/lesson.model.js";
import { HttpStatusCode } from "../constants/httpStatus.js";
import { Messages } from "../constants/messages.js";
import { sendNotificationToUser } from "../services/notification.service.js";

export const createEnrollment = async (req, res) => {
  try {
    const learnerId = req.user?.userId;
    const { course: courseId, paymentMethod } = req.body;

    const course = await Course.findOne({
      _id: courseId,
      status: "Published",
    }).select("_id title instructor");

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

    // Send Firebase Push Notification to Course Instructor
    sendNotificationToUser({
      userId: String(course.instructor),
      title: "New Course Enrollment",
      body: `A new learner has enrolled in ${course.title}.`,
      type: "enrollment",
      data: {
        courseId: String(course._id),
        enrollmentId: String(enrollment._id),
      },
    }).catch((error) => {
      console.error("Enrollment Push Notification Failed:", error);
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
