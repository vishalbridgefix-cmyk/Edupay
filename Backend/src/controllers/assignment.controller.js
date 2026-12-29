
import mongoose from "mongoose";
import Assignment from "../models/assignment.model.js";
import Module from "../models/module.model.js";
import Course from "../models/course.model.js";
import Enrollment from "../models/enrollment.model.js";
import { HttpStatusCode } from "../constants/httpStatus.js";
import { Messages } from "../constants/messages.js";
import { extname } from "path";

import {
  uploadAssignmentFile as uploadAssignmentFileToCloudinary,
  deleteCloudinaryAssignmentFile,
} from "../utils/uploadToCloudinary.js";

import { sendNotificationToUsers } from "../services/notification.service.js";

const assignmentFileExtensions = {
  video: [".mp4", ".mov", ".m4v", ".webm", ".avi"],
  pdf: [".pdf"],
  ppt: [".ppt", ".pptx"],
};

// Allowed Assignment Fields
const allowedFields = [
  "title",
  "instruction",
  "url",
  "format",
  "duration",
  "level",
  "totalMarks",
  "passingMarks",
  "deadline",
  "grade",
  "grading",
  "gradingBreakdown",
  "instructorFeedback",
  "submitted",
];

// Verify Module Ownership
const verifyModuleOwnership = async (moduleId, instructorId) => {
  const module = await Module.findById(moduleId);

  if (!module) {
    return { error: Messages.ASSIGNMENT_MODULE_NOT_FOUND };
  }

  const course = await Course.findOne({
    _id: module.courseId,
    instructor: instructorId,
  });

  if (!course) {
    return { error: Messages.ASSIGNMENT_UNAUTHORIZED };
  }

  return { module, course };
};

// Send Notification to Enrolled Learners
const notifyEnrolledLearners = async ({
  course,
  assignment,
  type,
}) => {
  try {
    const learnerIds = await Enrollment.distinct("learner", {
      course: course._id,
      status: { $in: ["In Progress", "Completed"] },
    });

    if (!learnerIds.length) {
      return;
    }

    const isCreated = type === "assignment_created";

    await sendNotificationToUsers({
      userIds: learnerIds,
      title: isCreated
        ? "New Assignment Available"
        : "Assignment Updated",
      body: isCreated
        ? `A new assignment "${assignment.title}" has been added to ${course.title}.`
        : `The assignment "${assignment.title}" has been updated in ${course.title}.`,
      type,
      data: {
        assignmentId: String(assignment._id),
        moduleId: String(assignment.moduleId),
        courseId: String(course._id),
      },
    });
  } catch (error) {
    console.error("Assignment Notification Failed:", error);
  }
};

// Create Assignment
const createAssignment = async (req, res) => {
  try {
    const { moduleId } = req.params;
    const instructorId = req.user?.userId;

    if (!instructorId) {
      return res.status(HttpStatusCode.UNAUTHORIZED).json({
        success: false,
        message: Messages.INSTRUCTOR_ID_NOT_FOUND,
      });
    }

    if (!mongoose.Types.ObjectId.isValid(moduleId)) {
      return res.status(HttpStatusCode.BAD_REQUEST).json({
        success: false,
        message: Messages.INVALID_MODULE_ID,
      });
    }

    const result = await verifyModuleOwnership(moduleId, instructorId);

    if (result.error === Messages.ASSIGNMENT_MODULE_NOT_FOUND) {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        success: false,
        message: Messages.ASSIGNMENT_MODULE_NOT_FOUND,
      });
    }

    if (result.error === Messages.ASSIGNMENT_UNAUTHORIZED) {
      return res.status(HttpStatusCode.FORBIDDEN).json({
        success: false,
        message: Messages.ASSIGNMENT_UNAUTHORIZED,
      });
    }

    const assignmentData = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        assignmentData[field] = req.body[field];
      }
    });

    const lastAssignment = await Assignment.findOne({
      moduleId,
    }).sort({ order: -1 });

    const nextOrder = lastAssignment ? lastAssignment.order + 1 : 1;

    const assignment = await Assignment.create({
      ...assignmentData,
      moduleId,
      status: "publish",
      order: nextOrder,
    });

    // Notify Enrolled Learners
    await notifyEnrolledLearners({
      course: result.course,
      assignment,
      type: "assignment_created",
    });

    return res.status(HttpStatusCode.CREATED).json({
      success: true,
      message: Messages.ASSIGNMENT_CREATED,
      data: assignment,
    });
  } catch (error) {
    console.error("Create Assignment Error:", error);

    const isValidationError =
      error.name === "ValidationError" || error.name === "CastError";

    return res
      .status(
        isValidationError
          ? HttpStatusCode.BAD_REQUEST
          : HttpStatusCode.INTERNAL_SERVER_ERROR,
      )
      .json({
        success: false,
        message: isValidationError
          ? error.message
          : Messages.ASSIGNMENT_CREATION_FAILED,
      });
  }
};

// Get All Assignments By Module ID
const getAssignmentsByModule = async (req, res) => {
  try {
    const { moduleId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(moduleId)) {
      return res.status(HttpStatusCode.BAD_REQUEST).json({
        success: false,
        message: Messages.INVALID_MODULE_ID,
      });
    }

    const module = await Module.findById(moduleId);

    if (!module) {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        success: false,
        message: Messages.ASSIGNMENT_MODULE_NOT_FOUND,
      });
    }

    const assignments = await Assignment.find({
      moduleId,
    }).sort({
      order: 1,
      createdAt: 1,
    });

    return res.status(HttpStatusCode.SUCCESS).json({
      success: true,
      message: Messages.ASSIGNMENT_FETCHED,
      count: assignments.length,
      data: assignments,
    });
  } catch (error) {
    console.error("Get Assignments Error:", error);

    return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: Messages.ASSIGNMENT_FETCH_FAILED,
    });
  }
};

// Get Assignment By ID
const getAssignmentById = async (req, res) => {
  try {
    const { assignmentId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(assignmentId)) {
      return res.status(HttpStatusCode.BAD_REQUEST).json({
        success: false,
        message: Messages.INVALID_ID,
      });
    }

    const assignment = await Assignment.findById(assignmentId);

    if (!assignment) {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        success: false,
        message: Messages.ASSIGNMENT_NOT_FOUND,
      });
    }

    return res.status(HttpStatusCode.SUCCESS).json({
      success: true,
      message: Messages.ASSIGNMENT_FETCHED,
      data: assignment,
    });
  } catch (error) {
    console.error("Get Assignment By ID Error:", error);

    return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: Messages.ASSIGNMENT_FETCH_FAILED,
    });
  }
};

// Upload Assignment File
const uploadAssignmentFile = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    const instructorId = req.user?.userId;

    if (!instructorId) {
      return res.status(HttpStatusCode.UNAUTHORIZED).json({
        success: false,
        message: Messages.INSTRUCTOR_ID_NOT_FOUND,
      });
    }

    if (!mongoose.Types.ObjectId.isValid(assignmentId)) {
      return res.status(HttpStatusCode.BAD_REQUEST).json({
        success: false,
        message: Messages.INVALID_ID,
      });
    }

    const assignment = await Assignment.findById(assignmentId);

    if (!assignment) {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        success: false,
        message: Messages.ASSIGNMENT_NOT_FOUND,
      });
    }

    const result = await verifyModuleOwnership(
      assignment.moduleId,
      instructorId,
    );

    if (result.error === Messages.ASSIGNMENT_MODULE_NOT_FOUND) {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        success: false,
        message: Messages.MODULE_NOT_FOUND,
      });
    }

    if (result.error === Messages.ASSIGNMENT_UNAUTHORIZED) {
      return res.status(HttpStatusCode.FORBIDDEN).json({
        success: false,
        message: Messages.ASSIGNMENT_UNAUTHORIZED,
      });
    }

    if (!req.file) {
      return res.status(HttpStatusCode.BAD_REQUEST).json({
        success: false,
        message: Messages.ASSIGNMENT_FILE_REQUIRED,
      });
    }

    if (assignment.format === "github") {
      return res.status(HttpStatusCode.BAD_REQUEST).json({
        success: false,
        message: Messages.ASSIGNMENT_GITHUB_UPLOAD_NOT_SUPPORTED,
      });
    }

    const extension = extname(req.file.originalname).toLowerCase();

    if (!assignmentFileExtensions[assignment.format]?.includes(extension)) {
      return res.status(HttpStatusCode.BAD_REQUEST).json({
        success: false,
        message: Messages.ASSIGNMENT_FILE_FORMAT_MISMATCH,
      });
    }

    const oldPublicId = assignment.publicId;
    const oldFormat = assignment.format;

    const uploadedFile = await uploadAssignmentFileToCloudinary(
      req.file,
      assignment.format,
    );

    assignment.url = uploadedFile.url;
    assignment.publicId = uploadedFile.publicId;

    await assignment.save();

    if (oldPublicId && oldPublicId !== uploadedFile.publicId) {
      await deleteCloudinaryAssignmentFile(oldPublicId, oldFormat);
    }

    return res.status(HttpStatusCode.SUCCESS).json({
      success: true,
      message: Messages.ASSIGNMENT_FILE_UPLOADED,
      data: assignment,
    });
  } catch (error) {
    console.error("Upload Assignment File Error:", error);

    return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: Messages.INTERNAL_SERVER_ERROR,
    });
  }
};

// Update Assignment
const updateAssignment = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    const instructorId = req.user?.userId;

    if (!instructorId) {
      return res.status(HttpStatusCode.UNAUTHORIZED).json({
        success: false,
        message: Messages.INSTRUCTOR_ID_NOT_FOUND,
      });
    }

    if (!mongoose.Types.ObjectId.isValid(assignmentId)) {
      return res.status(HttpStatusCode.BAD_REQUEST).json({
        success: false,
        message: Messages.INVALID_ID,
      });
    }

    const assignment = await Assignment.findById(assignmentId);

    if (!assignment) {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        success: false,
        message: Messages.ASSIGNMENT_NOT_FOUND,
      });
    }

    const result = await verifyModuleOwnership(
      assignment.moduleId,
      instructorId,
    );

    if (result.error === Messages.ASSIGNMENT_MODULE_NOT_FOUND) {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        success: false,
        message: Messages.MODULE_NOT_FOUND,
      });
    }

    if (result.error === Messages.ASSIGNMENT_UNAUTHORIZED) {
      return res.status(HttpStatusCode.FORBIDDEN).json({
        success: false,
        message: Messages.ASSIGNMENT_UNAUTHORIZED,
      });
    }

    const oldFormat = assignment.format;
    const oldPublicId = assignment.publicId;
    const formatChanged =
      req.body.format !== undefined && req.body.format !== oldFormat;

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        assignment[field] = req.body[field];
      }
    });

    if (formatChanged) {
      assignment.url =
        assignment.format === "github" ? req.body.url || null : null;
      assignment.publicId = null;
    }

    assignment.status = "publish";
    await assignment.save();

    // Notify Enrolled Learners
    await notifyEnrolledLearners({
      course: result.course,
      assignment,
      type: "assignment_updated",
    });

    if (formatChanged && oldPublicId) {
      await deleteCloudinaryAssignmentFile(oldPublicId, oldFormat);
    }

    return res.status(HttpStatusCode.SUCCESS).json({
      success: true,
      message: Messages.ASSIGNMENT_UPDATED,
      data: assignment,
    });
  } catch (error) {
    console.error("Update Assignment Error:", error);

    const isValidationError =
      error.name === "ValidationError" || error.name === "CastError";

    return res
      .status(
        isValidationError
          ? HttpStatusCode.BAD_REQUEST
          : HttpStatusCode.INTERNAL_SERVER_ERROR,
      )
      .json({
        success: false,
        message: isValidationError
          ? error.message
          : Messages.INTERNAL_SERVER_ERROR,
      });
  }
};

// Delete Assignment
const deleteAssignment = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    const instructorId = req.user?.userId;

    if (!instructorId) {
      return res.status(HttpStatusCode.UNAUTHORIZED).json({
        success: false,
        message: Messages.INSTRUCTOR_ID_NOT_FOUND,
      });
    }

    if (!mongoose.Types.ObjectId.isValid(assignmentId)) {
      return res.status(HttpStatusCode.BAD_REQUEST).json({
        success: false,
        message: Messages.INVALID_ID,
      });
    }

    const assignment = await Assignment.findById(assignmentId);

    if (!assignment) {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        success: false,
        message: Messages.ASSIGNMENT_NOT_FOUND,
      });
    }

    const result = await verifyModuleOwnership(
      assignment.moduleId,
      instructorId,
    );

    if (result.error === Messages.ASSIGNMENT_MODULE_NOT_FOUND) {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        success: false,
        message: Messages.MODULE_NOT_FOUND,
      });
    }

    if (result.error === Messages.ASSIGNMENT_UNAUTHORIZED) {
      return res.status(HttpStatusCode.FORBIDDEN).json({
        success: false,
        message: Messages.ASSIGNMENT_UNAUTHORIZED,
      });
    }

    if (assignment.publicId) {
      await deleteCloudinaryAssignmentFile(
        assignment.publicId,
        assignment.format,
      );
    }

    await assignment.deleteOne();

    return res.status(HttpStatusCode.SUCCESS).json({
      success: true,
      message: Messages.ASSIGNMENT_DELETED,
    });
  } catch (error) {
    console.error("Delete Assignment Error:", error);

    return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: Messages.INTERNAL_SERVER_ERROR,
    });
  }
};

// Get Published Assignments For A Learner's Enrolled Courses
const getLearnerAssignments = async (req, res) => {
  try {
    const learnerId = req.user?.userId;

    if (!learnerId || !mongoose.Types.ObjectId.isValid(learnerId)) {
      return res.status(HttpStatusCode.UNAUTHORIZED).json({
        success: false,
        message: Messages.INVALID_LEARNER_AUTHENTICATION,
      });
    }

    const enrolledCourseIds = await Enrollment.distinct("course", {
      learner: learnerId,
      status: { $in: ["In Progress", "Completed"] },
    });

    if (!enrolledCourseIds.length) {
      return res.status(HttpStatusCode.SUCCESS).json({
        success: true,
        message: Messages.ASSIGNMENT_FETCHED,
        count: 0,
        data: [],
      });
    }

    const modules = await Module.find({
      courseId: { $in: enrolledCourseIds },
    })
      .select("_id title courseId")
      .populate("courseId", "title");

    if (!modules.length) {
      return res.status(HttpStatusCode.SUCCESS).json({
        success: true,
        message: Messages.ASSIGNMENT_FETCHED,
        count: 0,
        data: [],
      });
    }

    const moduleById = new Map(
      modules.map((module) => [String(module._id), module]),
    );

    const assignments = await Assignment.find({
      moduleId: { $in: modules.map((module) => module._id) },
    })
      .sort({ deadline: 1, createdAt: -1 })
      .lean();

    const data = assignments.map((assignment) => {
      const module = moduleById.get(String(assignment.moduleId));

      return {
        ...assignment,
        moduleTitle: module?.title || "",
        courseId: module?.courseId?._id || null,
        courseTitle: module?.courseId?.title || "",
        grading: assignment.grading ?? null,
        grade: assignment.grade ?? null,
        gradingBreakdown: assignment.gradingBreakdown ?? [],
        instructorFeedback: assignment.instructorFeedback ?? "",
        submitted: Boolean(assignment.submitted),
      };
    });

    return res.status(HttpStatusCode.SUCCESS).json({
      success: true,
      message: Messages.ASSIGNMENT_FETCHED,
      count: data.length,
      data,
    });
  } catch (error) {
    console.error("Get Learner Assignments Error:", error);

    return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: Messages.ASSIGNMENT_FETCH_FAILED,
    });
  }
};

// Update Assignment Grading
const updateAssignmentGrading = async (req, res) => {
  try {
    const instructorId = req.user?.userId;
    const { assignmentId } = req.params;

    const {
      grade = null,
      gradingBreakdown = [],
      instructorFeedback = "",
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(assignmentId)) {
      return res.status(HttpStatusCode.BAD_REQUEST).json({
        success: false,
        message: Messages.INVALID_ID,
      });
    }

    const assignment = await Assignment.findById(assignmentId);

    if (!assignment) {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        success: false,
        message: Messages.ASSIGNMENT_NOT_FOUND,
      });
    }

    const result = await verifyModuleOwnership(
      assignment.moduleId,
      instructorId,
    );

    if (result.error) {
      return res.status(HttpStatusCode.FORBIDDEN).json({
        success: false,
        message: Messages.ASSIGNMENT_UNAUTHORIZED,
      });
    }

    const obtainedMarks = grade === null ? 0 : Number(grade);

    if (
      !Number.isFinite(obtainedMarks) ||
      obtainedMarks < 0 ||
      obtainedMarks > assignment.totalMarks
    ) {
      return res.status(HttpStatusCode.BAD_REQUEST).json({
        success: false,
        message: `Grade must be between 0 and ${assignment.totalMarks}`,
      });
    }

    assignment.grade = obtainedMarks;
    assignment.grading = {
      score: obtainedMarks,
      maxScore: assignment.totalMarks,
      breakdown: Array.isArray(gradingBreakdown) ? gradingBreakdown : [],
      feedback: String(instructorFeedback).trim(),
    };

    assignment.gradingBreakdown = Array.isArray(gradingBreakdown)
      ? gradingBreakdown
      : [];

    assignment.instructorFeedback = String(instructorFeedback).trim();
    assignment.submitted = Boolean(assignment.submitted);

    await assignment.save();

    return res.status(HttpStatusCode.SUCCESS).json({
      success: true,
      message: Messages.ASSIGNMENT_GRADING_UPDATED,
      data: assignment,
    });
  } catch (error) {
    console.error("Update Assignment Grading Error:", error);

    return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: Messages.ASSIGNMENT_GRADING_UPDATE_FAILED,
    });
  }
};

// Export Controllers
export {
  createAssignment,
  getAssignmentsByModule,
  getAssignmentById,
  uploadAssignmentFile,
  updateAssignment,
  deleteAssignment,
  getLearnerAssignments,
  updateAssignmentGrading,
};