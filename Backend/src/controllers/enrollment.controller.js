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
      });//This if is basically for any learner more than one time is not enrolled in that course. 11000 is code in mongoose for duplicaatte return code
    }

    console.error("Create enrollment failed:", error);

    return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: Messages.ENROLLMENT_FAILED,
    });
  }
};