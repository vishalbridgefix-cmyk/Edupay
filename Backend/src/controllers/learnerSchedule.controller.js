import mongoose from "mongoose";

import Enrollment from "../models/enrollment.model.js";
import LearnerSchedule from "../models/learnerSchedule.model.js";
import Course from "../models/course.model.js";
import Module from "../models/module.model.js";
import Lesson from "../models/lesson.model.js";
import { HttpStatusCode } from "../constants/httpStatus.js";
import { Messages } from "../constants/messages.js";

export const createLearnerSchedule = async (req, res) => {
  try {
    const learnerId = req.user?.userId;
    const {
      title,
      sessionDate,
      sessionTime,
      courseId,
      moduleId,
      lessonId,
    } = req.body;

    if (!learnerId || !mongoose.Types.ObjectId.isValid(learnerId)) {
      return res.status(HttpStatusCode.UNAUTHORIZED).json({
        success: false,
        message: "Invalid learner authentication",
      });
    }

    if (
      typeof title !== "string" ||
      !title.trim() ||
      title.trim().length > 120
    ) {
      return res.status(HttpStatusCode.BAD_REQUEST).json({
        success: false,
        message: "Schedule title is required and must be 120 characters or less",
      });
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(sessionDate || "")) {
      return res.status(HttpStatusCode.BAD_REQUEST).json({
        success: false,
        message: "A valid session date is required",
      });
    }

    if (!/^([01]\d|2[0-3]):([0-5]\d)$/.test(sessionTime || "")) {
      return res.status(HttpStatusCode.BAD_REQUEST).json({
        success: false,
        message: "A valid session time is required",
      });
    }

    if (
      !mongoose.Types.ObjectId.isValid(courseId) ||
      !mongoose.Types.ObjectId.isValid(moduleId) ||
      !mongoose.Types.ObjectId.isValid(lessonId)
    ) {
      return res.status(HttpStatusCode.BAD_REQUEST).json({
        success: false,
        message: "Course, module, and lesson IDs are required",
      });
    }

    const enrollment = await Enrollment.findOne({
      learner: learnerId,
      course: courseId,
      status: { $in: ["In Progress", "Completed"] },
    });

    if (!enrollment) {
      return res.status(HttpStatusCode.FORBIDDEN).json({
        success: false,
        message: "You can only schedule lessons from enrolled courses",
      });
    }

    const course = await Course.findById(courseId).select("instructor");
    if (!course?.instructor) {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        success: false,
        message: "Course instructor was not found",
      });
    }

    const moduleRecord = await Module.findOne({
      _id: moduleId,
      courseId,
    });
    if (!moduleRecord) {
      return res.status(HttpStatusCode.BAD_REQUEST).json({
        success: false,
        message: "The selected module does not belong to this course",
      });
    }

    const lessonRecord = await Lesson.findOne({
      _id: lessonId,
      moduleId,
    });
    if (!lessonRecord) {
      return res.status(HttpStatusCode.BAD_REQUEST).json({
        success: false,
        message: "The selected lesson does not belong to this module",
      });
    }

    const sessionDateTime = new Date(
      `${sessionDate}T${sessionTime}:00.000Z`,
    );

    if (Number.isNaN(sessionDateTime.getTime())) {
      return res.status(HttpStatusCode.BAD_REQUEST).json({
        success: false,
        message: "A valid session date and time is required",
      });
    }

    const todayKey = new Date().toISOString().slice(0, 10);
    if (sessionDate < todayKey) {
      return res.status(HttpStatusCode.BAD_REQUEST).json({
        success: false,
        message: "Schedules cannot be added before today",
      });
    }

    const schedule = await LearnerSchedule.create({
      learner: learnerId,
      instructor: course.instructor,
      title: title.trim(),
      sessionDateTime,
      course: courseId,
      module: moduleId,
      lesson: lessonId,
    });

    const isoDateTime = schedule.sessionDateTime.toISOString();

    return res.status(HttpStatusCode.CREATED).json({
      success: true,
      message: "Schedule created successfully",
      data: {
        sessionId: schedule._id,
        sessionTitle: schedule.title,
        sessionDate: isoDateTime.slice(0, 10),
        sessionTime: isoDateTime.slice(11, 16),
        courseId: schedule.course,
        moduleId: schedule.module,
        lessonId: schedule.lesson,
        instructorId: schedule.instructor,
      },
    });
  } catch (error) {
    console.error("Create Learner Schedule Error:", error);

    return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: Messages.INTERNAL_SERVER_ERROR,
    });
  }
};

const formatSchedule = (schedule) => {
  const isoDateTime = schedule.sessionDateTime.toISOString();

  return {
    sessionId: schedule._id,
    sessionTitle: schedule.title,
    sessionDate: isoDateTime.slice(0, 10),
    sessionTime: isoDateTime.slice(11, 16),
    courseId: schedule.course?._id || schedule.course,
    moduleId: schedule.module?._id || schedule.module,
    lessonId: schedule.lesson?._id || schedule.lesson,
    instructorId: schedule.instructor?._id || schedule.instructor,
    instructorName: schedule.instructor?.fullName || "Instructor",
  };
};

export const getLearnerSchedules = async (req, res) => {
  try {
    const learnerId = req.user?.userId;

    if (!learnerId || !mongoose.Types.ObjectId.isValid(learnerId)) {
      return res.status(HttpStatusCode.UNAUTHORIZED).json({
        success: false,
        message: "Invalid learner authentication",
      });
    }

    const schedules = await LearnerSchedule.find({ learner: learnerId })
      .populate("course", "title")
      .populate("module", "title")
      .populate("lesson", "title")
      .populate("instructor", "fullName")
      .sort({ sessionDateTime: 1 });

    return res.status(HttpStatusCode.SUCCESS).json({
      success: true,
      message: "Learner schedules fetched successfully",
      data: schedules.map(formatSchedule),
    });
  } catch (error) {
    console.error("Get Learner Schedules Error:", error);
    return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: Messages.INTERNAL_SERVER_ERROR,
    });
  }
};

export const getLearnerScheduleById = async (req, res) => {
  try {
    const learnerId = req.user?.userId;
    const { sessionId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(learnerId) ||
        !mongoose.Types.ObjectId.isValid(sessionId)) {
      return res.status(HttpStatusCode.BAD_REQUEST).json({
        success: false,
        message: "Invalid learner or schedule ID",
      });
    }

    const schedule = await LearnerSchedule.findOne({
      _id: sessionId,
      learner: learnerId,
    })
      .populate("course", "title")
      .populate("module", "title")
      .populate("lesson", "title")
      .populate("instructor", "fullName");

    if (!schedule) {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        success: false,
        message: "Schedule not found",
      });
    }

    return res.status(HttpStatusCode.SUCCESS).json({
      success: true,
      message: "Learner schedule fetched successfully",
      data: formatSchedule(schedule),
    });
  } catch (error) {
    console.error("Get Learner Schedule Error:", error);
    return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: Messages.INTERNAL_SERVER_ERROR,
    });
  }
};

export const updateLearnerSchedule = async (req, res) => {
  try {
    const learnerId = req.user?.userId;
    const { sessionId } = req.params;
    const { title, sessionDate, sessionTime, courseId, moduleId, lessonId } =
      req.body;

    if (!mongoose.Types.ObjectId.isValid(learnerId) ||
        !mongoose.Types.ObjectId.isValid(sessionId)) {
      return res.status(HttpStatusCode.BAD_REQUEST).json({
        success: false,
        message: "Invalid learner or schedule ID",
      });
    }

    const schedule = await LearnerSchedule.findOne({
      _id: sessionId,
      learner: learnerId,
    });

    if (!schedule) {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        success: false,
        message: "Schedule not found",
      });
    }

    const nextCourseId = courseId || String(schedule.course);
    const nextModuleId = moduleId || String(schedule.module);
    const nextLessonId = lessonId || String(schedule.lesson);

    const enrollment = await Enrollment.findOne({
      learner: learnerId,
      course: nextCourseId,
      status: { $in: ["In Progress", "Completed"] },
    });
    if (!enrollment) {
      return res.status(HttpStatusCode.FORBIDDEN).json({
        success: false,
        message: "You can only schedule lessons from enrolled courses",
      });
    }

    const course = await Course.findById(nextCourseId).select("instructor");
    const moduleRecord = await Module.findOne({
      _id: nextModuleId,
      courseId: nextCourseId,
    });
    const lessonRecord = await Lesson.findOne({
      _id: nextLessonId,
      moduleId: nextModuleId,
    });

    if (!course?.instructor || !moduleRecord || !lessonRecord) {
      return res.status(HttpStatusCode.BAD_REQUEST).json({
        success: false,
        message: "The course, module, and lesson selection is invalid",
      });
    }

    if (title) schedule.title = title.trim();
    if (courseId) schedule.course = courseId;
    if (moduleId) schedule.module = moduleId;
    if (lessonId) schedule.lesson = lessonId;
    schedule.instructor = course.instructor;

    if (sessionDate && sessionTime) {
      const sessionDateTime = new Date(
        `${sessionDate}T${sessionTime}:00.000Z`,
      );
      if (Number.isNaN(sessionDateTime.getTime())) {
        return res.status(HttpStatusCode.BAD_REQUEST).json({
          success: false,
          message: "A valid session date and time is required",
        });
      }
      if (sessionDate < new Date().toISOString().slice(0, 10)) {
        return res.status(HttpStatusCode.BAD_REQUEST).json({
          success: false,
          message: "Schedules cannot be edited to a date before today",
        });
      }
      schedule.sessionDateTime = sessionDateTime;
    } else if (sessionDate || sessionTime) {
      const currentDate = schedule.sessionDateTime.toISOString();
      const date = sessionDate || currentDate.slice(0, 10);
      const time = sessionTime || currentDate.slice(11, 16);
      if (date < new Date().toISOString().slice(0, 10)) {
        return res.status(HttpStatusCode.BAD_REQUEST).json({
          success: false,
          message: "Schedules cannot be edited to a date before today",
        });
      }
      const sessionDateTime = new Date(`${date}T${time}:00.000Z`);
      schedule.sessionDateTime = sessionDateTime;
    }

    await schedule.save();

    return res.status(HttpStatusCode.SUCCESS).json({
      success: true,
      message: "Schedule updated successfully",
      data: formatSchedule(schedule),
    });
  } catch (error) {
    console.error("Update Learner Schedule Error:", error);
    return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: Messages.INTERNAL_SERVER_ERROR,
    });
  }
};

export const deleteLearnerSchedule = async (req, res) => {
  try {
    const learnerId = req.user?.userId;
    const { sessionId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(learnerId) ||
        !mongoose.Types.ObjectId.isValid(sessionId)) {
      return res.status(HttpStatusCode.BAD_REQUEST).json({
        success: false,
        message: "Invalid learner or schedule ID",
      });
    }

    const schedule = await LearnerSchedule.findOneAndDelete({
      _id: sessionId,
      learner: learnerId,
    });

    if (!schedule) {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        success: false,
        message: "Schedule not found",
      });
    }

    return res.status(HttpStatusCode.SUCCESS).json({
      success: true,
      message: "Schedule deleted successfully",
    });
  } catch (error) {
    console.error("Delete Learner Schedule Error:", error);
    return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: Messages.INTERNAL_SERVER_ERROR,
    });
  }
};
