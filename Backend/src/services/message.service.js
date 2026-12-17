import Course from "../models/course.model.js";
import Enrollment from "../models/enrollment.model.js";

export const getEligibleMessagePartnerIds = async (userId, role) => {
  if (role === "learner") {
    const enrolledCourseIds = await Enrollment.distinct("course", {
      learner: userId,
    });

    return Course.distinct("instructor", {
      _id: { $in: enrolledCourseIds },
    });
  }

  if (role === "instructor") {
    const instructorCourseIds = await Course.distinct("_id", {
      instructor: userId,
    });

    return Enrollment.distinct("learner", {
      course: { $in: instructorCourseIds },
    });
  }

  return [];
};

export const isEligibleMessagePair = async (learnerId, instructorId) => {
  const instructorCourseIds = await Course.distinct("_id", {
    instructor: instructorId,
  });

  if (!instructorCourseIds.length) {
    return false;
  }

  return Boolean(
    await Enrollment.exists({
      learner: learnerId,
      course: { $in: instructorCourseIds },
    }),
  );
};
