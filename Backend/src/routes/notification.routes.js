
import express from "express";

import {
  registerDeviceToken,
  removeDeviceToken,
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from "../controllers/notification.controller.js";

import { isAuthenticated } from "../middleware/authMiddleware.js";

const router = express.Router();

// Register FCM device token
router.post(
  "/device-token",
  isAuthenticated,
  registerDeviceToken,
);

// Remove FCM device token
router.delete(
  "/device-token",
  isAuthenticated,
  removeDeviceToken,
);

// Get notification history
router.get(
  "/",
  isAuthenticated,
  getNotifications,
);

// Mark single notification as read
router.patch(
  "/:notificationId/read",
  isAuthenticated,
  markNotificationAsRead,
);

// Mark all notifications as read
router.patch(
  "/read-all",
  isAuthenticated,
  markAllNotificationsAsRead,
);

export default router;
