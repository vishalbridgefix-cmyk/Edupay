import mongoose from "mongoose";

import LearningActivity from "../models/learningActivity.model.js";
import { HttpStatusCode } from "../constants/httpStatus.js";
import { Messages, validationMessages } from "../constants/messages.js";

const calculateLearningStats = (activities) => {
  const totalMinutes = activities.reduce(
    (total, activity) => total + Number(activity.durationMinutes || 0),
    0,
  );
  const totalHoursLearned = Number((totalMinutes / 60).toFixed(1));
  const learningDateKeys = new Set(
    activities.map((activity) =>
      new Date(activity.activityDate).toISOString().slice(0, 10),
    ),
  );

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const yesterday = new Date(today);
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);

  let currentDate = learningDateKeys.has(today.toISOString().slice(0, 10))
    ? today
    : learningDateKeys.has(yesterday.toISOString().slice(0, 10))
      ? yesterday
      : null;
  let currentLearningStreak = 0;

  while (currentDate) {
    const dateKey = currentDate.toISOString().slice(0, 10);
    if (!learningDateKeys.has(dateKey)) break;
    currentLearningStreak += 1;
    currentDate = new Date(currentDate);
    currentDate.setUTCDate(currentDate.getUTCDate() - 1);
  }

  return { totalHoursLearned, currentLearningStreak };
};

export const createLearningActivity = async (req, res) => {
  try {
    const learnerId = req.user?.userId;
    const { durationMinutes, activityDate } = req.body;

    if (!learnerId || !mongoose.Types.ObjectId.isValid(learnerId)) {
      return res.status(HttpStatusCode.UNAUTHORIZED).json({
        success: false,
        message: validationMessages.INVALID_LEARNER_AUTHENTICATION,
      });
    }

    const activity = await LearningActivity.create({
      learner: learnerId,
      durationMinutes,
      activityDate: activityDate || new Date(),
    });

    return res.status(HttpStatusCode.CREATED).json({
      success: true,
      message: Messages.LEARNING_ACTIVITY_CREATED,
      data: {
        activityId: activity._id,
        durationMinutes: activity.durationMinutes,
        activityDate: activity.activityDate,
      },
    });
  } catch (error) {
    console.error("Create Learning Activity Error:", error);
    return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: Messages.INTERNAL_SERVER_ERROR,
    });
  }
};

export const getLearningActivityStats = async (req, res) => {
  try {
    const learnerId = req.user?.userId;

    if (!learnerId || !mongoose.Types.ObjectId.isValid(learnerId)) {
      return res.status(HttpStatusCode.UNAUTHORIZED).json({
        success: false,
        message: validationMessages.INVALID_LEARNER_AUTHENTICATION,
      });
    }

    const activities = await LearningActivity.find({ learner: learnerId });
    const stats = calculateLearningStats(activities);

    return res.status(HttpStatusCode.SUCCESS).json({
      success: true,
      message: Messages.LEARNING_ACTIVITY_STATS_FETCHED,
      data: stats,
    });
  } catch (error) {
    console.error("Get Learning Activity Stats Error:", error);
    return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: Messages.INTERNAL_SERVER_ERROR,
    });
  }
};

export const getLearningActivities = async (req, res) => {
  try {
    const learnerId = req.user?.userId;

    if (!learnerId || !mongoose.Types.ObjectId.isValid(learnerId)) {
      return res.status(HttpStatusCode.UNAUTHORIZED).json({
        success: false,
        message: validationMessages.INVALID_LEARNER_AUTHENTICATION,
      });
    }

    const activities = await LearningActivity.find({ learner: learnerId })
      .sort({ activityDate: -1 })
      .select("durationMinutes activityDate");

    return res.status(HttpStatusCode.SUCCESS).json({
      success: true,
      message: Messages.LEARNING_ACTIVITIES_FETCHED,
      data: activities,
    });
  } catch (error) {
    console.error("Get Learning Activities Error:", error);
    return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: Messages.INTERNAL_SERVER_ERROR,
    });
  }
};
