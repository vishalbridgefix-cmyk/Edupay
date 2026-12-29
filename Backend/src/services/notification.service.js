
import mongoose from "mongoose";

import { messaging } from "../config/firebase.js";
import DeviceToken from "../models/deviceToken.model.js";
import Notification from "../models/notification.model.js";
import { Messages } from "../constants/messages.js";

// Convert notification data into FCM-compatible string values
const formatFCMData = (data = {}) => {
  return Object.fromEntries(
    Object.entries(data).map(([key, value]) => [
      key,
      typeof value === "string" ? value : JSON.stringify(value ?? ""),
    ]),
  );
};

// Send notification to one user
export const sendNotificationToUser = async ({
  userId,
  title,
  body,
  type,
  data = {},
}) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      throw new Error(Messages.INVALID_NOTIFICATION_USER_ID);
    }

    // 1. Save notification in MongoDB
    const notification = await Notification.create({
      userId,
      title,
      body,
      type,
      data,
    });

    // 2. Get all registered device tokens of the user
    const deviceTokens = await DeviceToken.find({ userId }).select(
      "token",
    );

    if (!deviceTokens.length) {
      return {
        success: true,
        message: Messages.NOTIFICATION_SAVED_NO_DEVICES,
        notification,
      };
    }

    const tokens = deviceTokens.map((device) => device.token);

    // 3. Send push notification using Firebase
    const response = await messaging.sendEachForMulticast({
      tokens,
      notification: {
        title,
        body,
      },
      data: formatFCMData({
        ...data,
        notificationId: notification._id.toString(),
        type,
      }),
    });

    // 4. Remove invalid or expired device tokens
    const invalidTokens = [];

    response.responses.forEach((result, index) => {
      if (
        !result.success &&
        [
          "messaging/registration-token-not-registered",
          "messaging/invalid-registration-token",
        ].includes(result.error?.code)
      ) {
        invalidTokens.push(tokens[index]);
      }
    });

    if (invalidTokens.length) {
      await DeviceToken.deleteMany({
        token: { $in: invalidTokens },
      });
    }

    return {
      success: true,
      message: Messages.NOTIFICATION_PROCESSED,
      notification,
      pushResult: {
        successCount: response.successCount,
        failureCount: response.failureCount,
      },
    };
  } catch (error) {
    console.error("Send Notification Error:", error);
    throw error;
  }
};

// Send notification to multiple users
export const sendNotificationToUsers = async ({
  userIds,
  title,
  body,
  type,
  data = {},
}) => {
  const uniqueUserIds = [
    ...new Set(userIds.map((id) => String(id))),
  ];

  const results = await Promise.allSettled(
    uniqueUserIds.map((userId) =>
      sendNotificationToUser({
        userId,
        title,
        body,
        type,
        data,
      }),
    ),
  );

  return {
    totalUsers: uniqueUserIds.length,
    successful: results.filter(
      (result) => result.status === "fulfilled",
    ).length,
    failed: results.filter(
      (result) => result.status === "rejected",
    ).length,
    results,
  };
};
