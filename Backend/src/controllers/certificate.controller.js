import mongoose from "mongoose";
import Certificate from "../models/certificate.model.js";
import Enrollment from "../models/enrollment.model.js";
import { Messages } from "../constants/messages.js";
import { HttpStatusCode } from "../constants/httpStatus.js";

const formatCertificate = (certificate) => {
  const issueDate = new Date(certificate.issueDate);
  const date = Number.isNaN(issueDate.getTime())
    ? ""
    : issueDate.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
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
      message: "Invalid learner authentication",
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
                learner: learnerId,
                course: enrollment.course._id,
                courseName: enrollment.course.title,
                issueDate: new Date(),
              },
            },
            { upsert: true },
          ),
        ),
    );

    const certificates = await Certificate.find({ learner: learnerId })
      .populate("learner", "fullName")
      .populate("course", "title")
      .sort({ issueDate: -1 });

    return res.status(HttpStatusCode.SUCCESS).json({
      success: true,
      message: "Certificates fetched successfully",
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
      message: "Invalid learner authentication",
    });
  }

  try {
    const certificate = await Certificate.findOne({
      _id: certificateId,
      learner: learnerId,
    })
      .populate("learner", "fullName")
      .populate("course", "title");

    if (!certificate) {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        success: false,
        message: "Certificate not found",
      });
    }

    return res.status(HttpStatusCode.SUCCESS).json({
      success: true,
      message: "Certificate fetched successfully",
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

