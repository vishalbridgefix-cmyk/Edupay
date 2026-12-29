import mongoose from "mongoose";
import Certificate from "../models/certificate.model.js";
import Enrollment from "../models/enrollment.model.js";
import { Messages, validationMessages } from "../constants/messages.js";
import { HttpStatusCode } from "../constants/httpStatus.js";

const formatCertificate = (certificate) => {
  const issueDate = new Date(certificate.issueDate);
  const date = Number.isNaN(issueDate.getTime())
    ? ""
    : issueDate.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        timeZone: "Asia/Kolkata",
      }).toUpperCase();

  return {
    id: certificate._id,
    type: "COURSE",
    title: certificate.courseName,
    course: "Course completion",
    achievement: "Completed 100% - Final grade A",
    date,
    learnerName: certificate.learner?.fullName || "Learner",
  };
};

export const getLearnerCertificates = async (req, res) => {
  const learnerId = req.user?.userId;

  if (!learnerId || !mongoose.Types.ObjectId.isValid(learnerId)) {
    return res.status(HttpStatusCode.UNAUTHORIZED).json({
      success: false,
      message: validationMessages.INVALID_LEARNER_AUTHENTICATION,
    });
  }

  try {
    const completedEnrollments = await Enrollment.find({
      learner: learnerId,
      status: "Completed",
    }).populate("course", "title");

    await Promise.all(
      completedEnrollments
        .filter((enrollment) => enrollment.course)
        .map((enrollment) =>
          Certificate.updateOne(
            { learner: learnerId, course: enrollment.course._id },
            {
              $setOnInsert: {
                courseName: enrollment.course.title,
                issueDate:
                  enrollment.completedAt || enrollment.updatedAt || new Date(),
              },
            },
            { upsert: true },
          ),
        ),
    );//Promise.all use for executing multiple asynchronous certificate update concurrently in parallel

    const certificates = await Certificate.find({ learner: learnerId })
      .populate("learner", "fullName")
      .sort({ issueDate: -1 });

    return res.status(HttpStatusCode.SUCCESS).json({
      success: true,
      message: Messages.FETCHED,
      data: {
        certificates: certificates.map(formatCertificate),
      },
    });
  } catch (error) {
    console.error("Get Learner Certificates Error:", error);
    return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: Messages.INTERNAL_SERVER_ERROR,
    });
  }
};

export const getLearnerCertificateById = async (req, res) => {
  const learnerId = req.user?.userId;
  const { certificateId } = req.params;

  if (!learnerId || !mongoose.Types.ObjectId.isValid(learnerId)) {
    return res.status(HttpStatusCode.UNAUTHORIZED).json({
      success: false,
      message: validationMessages.INVALID_LEARNER_AUTHENTICATION,
    });
  }

  if (!mongoose.Types.ObjectId.isValid(certificateId)) {
    return res.status(HttpStatusCode.NOT_FOUND).json({
      success: false,
      message: Messages.NOT_FOUND,
    });
  }

  try {
    const certificate = await Certificate.findOne({
      _id: certificateId,
      learner: learnerId,
    }).populate("learner", "fullName");

    if (!certificate) {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        success: false,
        message: Messages.NOT_FOUND,
      });
    }

    return res.status(HttpStatusCode.SUCCESS).json({
      success: true,
      message: Messages.FETCHED,
      data: formatCertificate(certificate),
    });
  } catch (error) {
    console.error("Get Learner Certificate Error:", error);
    return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: Messages.INTERNAL_SERVER_ERROR,
    });
  }
};
