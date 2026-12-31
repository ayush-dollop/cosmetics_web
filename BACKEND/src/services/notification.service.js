const Notification = require("../models/notification.model");
const AppError = require("../utils/AppError");

const getMyNotifications = async (userId) => {
  const notifications = await Notification.find({ user: userId })
    .sort({ createdAt: -1 })
    .limit(50);

  const unreadCount = await Notification.countDocuments({
    user: userId,
    isRead: false,
  });

  return { notifications, unreadCount };
};

const markAsRead = async (notificationId, userId) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: notificationId, user: userId },
    { isRead: true, readAt: new Date() },
    { new: true }
  );

  if (!notification) {
    throw new AppError("Notification not found", 404, "NOTIFICATION_NOT_FOUND");
  }

  return notification;
};

const markAllAsRead = async (userId) => {
  return Notification.updateMany(
    { user: userId, isRead: false },
    { isRead: true, readAt: new Date() }
  );
};

const sendNotification = async ({ userId, title, message, type, link }) => {
  if (!userId || !title || !message) {
    throw new AppError("userId, title, and message are required", 400, "MISSING_REQUIRED_FIELDS");
  }

  return Notification.create({
    user: userId,
    title,
    message,
    type: type || "system",
    link: link || "",
  });
};

module.exports = {
  getMyNotifications,
  markAsRead,
  markAllAsRead,
  sendNotification,
};

