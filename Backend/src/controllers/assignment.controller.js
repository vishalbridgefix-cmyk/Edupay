import Course from "../models/course.model.js";
import Module from "../models/module.model.js";
import Assignment from "../models/assignment.model.js";

import { HttpStatusCode } from "../constants/httpStatus.js";
import { Messages } from "../constants/messages.js";

// Update Assignment
export const updateAssignment = async (req, res) => {
  try {
    const { assignmentId } = req.params;

    const assignment = await Assignment.findById(assignmentId);

    if (!assignment) {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        success: false,
        message: Messages.ASSIGNMENT_NOT_FOUND,
      });
    }

    const module = await Module.findById(assignment.moduleId);

    if (!module) {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        success: false,
        message: Messages.MODULE_NOT_FOUND,
      });
    }

    const course = await Course.findOne({
      _id: module.courseId,
      instructorId: req.user.id,
    });

    if (!course) {
      return res.status(HttpStatusCode.FORBIDDEN).json({
        success: false,
        message: Messages.ASSIGNMENT_UNAUTHORIZED,
      });
    }

    Object.assign(assignment, req.body);

    await assignment.save();

    return res.status(HttpStatusCode.SUCCESS).json({
      success: true,
      message: Messages.ASSIGNMENT_UPDATED,
      data: assignment,
    });
  } catch (error) {
    return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: Messages.INTERNAL_SERVER_ERROR,
    });
  }
};

// Update Assignment Status
export const updateAssignmentStatus = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    const { status } = req.body;

    if (!["draft", "publish"].includes(status)) {
      return res.status(HttpStatusCode.BAD_REQUEST).json({
        success: false,
        message: Messages.ASSIGNMENT_INVALID_STATUS,
      });
    }

    const assignment = await Assignment.findById(assignmentId);

    if (!assignment) {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        success: false,
        message: Messages.ASSIGNMENT_NOT_FOUND,
      });
    }

    const module = await Module.findById(assignment.moduleId);

    if (!module) {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        success: false,
        message: Messages.MODULE_NOT_FOUND,
      });
    }

    const course = await Course.findOne({
      _id: module.courseId,
      instructorId: req.user.id,
    });

    if (!course) {
      return res.status(HttpStatusCode.FORBIDDEN).json({
        success: false,
        message: Messages.ASSIGNMENT_UNAUTHORIZED,
      });
    }

    assignment.status = status;

    await assignment.save();

    return res.status(HttpStatusCode.SUCCESS).json({
      success: true,
      message: Messages.ASSIGNMENT_STATUS_UPDATED,
      data: assignment,
    });
  } catch (error) {
    return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: Messages.INTERNAL_SERVER_ERROR,
    });
  }
};

// Delete Assignment
export const deleteAssignment = async (req, res) => {
  try {
    const { assignmentId } = req.params;

    const assignment = await Assignment.findById(assignmentId);

    if (!assignment) {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        success: false,
        message: Messages.ASSIGNMENT_NOT_FOUND,
      });
    }

    const module = await Module.findById(assignment.moduleId);

    if (!module) {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        success: false,
        message: Messages.MODULE_NOT_FOUND,
      });
    }

    const course = await Course.findOne({
      _id: module.courseId,
      instructorId: req.user.id,
    });

    if (!course) {
      return res.status(HttpStatusCode.FORBIDDEN).json({
        success: false,
        message: Messages.ASSIGNMENT_UNAUTHORIZED,
      });
    }

    await assignment.deleteOne();

    return res.status(HttpStatusCode.SUCCESS).json({
      success: true,
      message: Messages.ASSIGNMENT_DELETED,
    });
  } catch (error) {
    return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: Messages.INTERNAL_SERVER_ERROR,
    });
  }
};