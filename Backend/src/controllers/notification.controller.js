
import mongoose from "mongoose";

import DeviceToken from "../models/deviceToken.model.js";
import Notification from "../models/notification.model.js";
import { Messages } from "../constants/messages.js";

// Register FCM Device Token
export const registerDeviceToken = async (req, res) => {
  try {
    const userId = req.user?.userId;
    const { token, deviceType = "web" } = req.body;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: Messages.NOTIFICATION_AUTH_REQUIRED,
      });
    }

    if (!token || typeof token !== "string" || !token.trim()) {
      return res.status(400).json({
        success: false,
        message: Messages.DEVICE_TOKEN_REQUIRED,
      });
    }

    if (!["web", "android", "ios"].includes(deviceType)) {
      return res.status(400).json({
        success: false,
        message: Messages.INVALID_DEVICE_TYPE,
      });
    }

    const deviceToken = await DeviceToken.findOneAndUpdate(
      { token: token.trim() },
      {
        $set: {
          userId,
          token: token.trim(),
          deviceType,
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
      },
    );

    return res.status(200).json({
      success: true,
      message: Messages.DEVICE_TOKEN_REGISTERED,
      data: deviceToken,
    });
  } catch (error) {
    console.error("Register Device Token Error:", error);

    return res.status(500).json({
      success: false,
      message: Messages.DEVICE_TOKEN_REGISTER_FAILED,
    });
  }
};

// Remove FCM Device Token
export const removeDeviceToken = async (req, res) => {
  try {
    const userId = req.user?.userId;
    const { token } = req.body;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: Messages.NOTIFICATION_AUTH_REQUIRED,
      });
    }

    if (!token || typeof token !== "string") {
      return res.status(400).json({
        success: false,
        message: Messages.DEVICE_TOKEN_REQUIRED,
      });
    }

    const deletedToken = await DeviceToken.findOneAndDelete({
      userId,
      token: token.trim(),
    });

    if (!deletedToken) {
      return res.status(404).json({
        success: false,
        message: Messages.DEVICE_TOKEN_NOT_FOUND,
      });
    }

    return res.status(200).json({
      success: true,
      message: Messages.DEVICE_TOKEN_REMOVED,
    });
  } catch (error) {
    console.error("Remove Device Token Error:", error);

    return res.status(500).json({
      success: false,
      message: Messages.DEVICE_TOKEN_REMOVE_FAILED,
    });
  }
};

// Get Notification History
export const getNotifications = async (req, res) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: Messages.NOTIFICATION_AUTH_REQUIRED,
      });
    }

    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);

    const limit = Math.min(
      50,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 10),
    );

    const skip = (page - 1) * limit;

    const [notifications, total, unreadCount] = await Promise.all([
      Notification.find({ userId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Notification.countDocuments({ userId }),

      Notification.countDocuments({
        userId,
        isRead: false,
      }),
    ]);

    return res.status(200).json({
      success: true,
      message: Messages.NOTIFICATIONS_FETCHED,
      data: notifications,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
      unreadCount,
    });
  } catch (error) {
    console.error("Get Notifications Error:", error);

    return res.status(500).json({
      success: false,
      message: Messages.NOTIFICATIONS_FETCH_FAILED,
    });
  }
};

// Mark Single Notification As Read
export const markNotificationAsRead = async (req, res) => {
  try {
    const userId = req.user?.userId;
    const { notificationId } = req.params;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: Messages.NOTIFICATION_AUTH_REQUIRED,
      });
    }

    if (!mongoose.Types.ObjectId.isValid(notificationId)) {
      return res.status(400).json({
        success: false,
        message: Messages.INVALID_NOTIFICATION_ID,
      });
    }

    const notification = await Notification.findOneAndUpdate(
      {
        _id: notificationId,
        userId,
      },
      {
        $set: {
          isRead: true,
          readAt: new Date(),
        },
      },
      {
        new: true,
      },
    );

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: Messages.NOTIFICATION_NOT_FOUND,
      });
    }

    return res.status(200).json({
      success: true,
      message: Messages.NOTIFICATION_MARKED_READ,
      data: notification,
    });
  } catch (error) {
    console.error("Mark Notification Read Error:", error);

    return res.status(500).json({
      success: false,
      message: Messages.NOTIFICATION_UPDATE_FAILED,
    });
  }
};

// Mark All Notifications As Read
export const markAllNotificationsAsRead = async (req, res) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: Messages.NOTIFICATION_AUTH_REQUIRED,
      });
    }

    await Notification.updateMany(
      {
        userId,
        isRead: false,
      },
      {
        $set: {
          isRead: true,
          readAt: new Date(),
        },
      },
    );

    return res.status(200).json({
      success: true,
      message: Messages.ALL_NOTIFICATIONS_MARKED_READ,
    });
  } catch (error) {
    console.error("Mark All Notifications Read Error:", error);

    return res.status(500).json({
      success: false,
      message: Messages.NOTIFICATION_UPDATE_FAILED,
    });
  }
};
