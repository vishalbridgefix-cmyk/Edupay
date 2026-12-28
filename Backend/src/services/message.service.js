import Course from "../models/course.model.js";
import Enrollment from "../models/enrollment.model.js";
import { ROLES } from "../constants/roles.js";

export const getEligibleMessagePartnerIds = async (userId, role) => {
  if (role === ROLES.LEARNER) {
    const enrolledCourseIds = await Enrollment.distinct("course", {
      learner: userId,
    });

    return Course.distinct("instructor", {
      _id: { $in: enrolledCourseIds },
    });
  }

  if (role === ROLES.INSTRUCTOR) {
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
  });//Check the pair which means find all the instructor course ids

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