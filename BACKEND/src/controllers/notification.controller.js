const notificationService = require("../services/notification.service");

const getMyNotifications = async (req, res) => {
  const { notifications, unreadCount } = await notificationService.getMyNotifications(
    req.user._id
  );

  res.status(200).json({
    success: true,
    unreadCount,
    count: notifications.length,
    data: notifications,
  });
};

const markAsRead = async (req, res) => {
  const notification = await notificationService.markAsRead(
    req.params.id,
    req.user._id
  );

  res.status(200).json({
    success: true,
    message: "Notification marked as read",
    data: notification,
  });
};

const markAllAsRead = async (req, res) => {
  await notificationService.markAllAsRead(req.user._id);

  res.status(200).json({
    success: true,
    message: "All notifications marked as read",
  });
};

const sendNotification = async (req, res) => {
  const notification = await notificationService.sendNotification(req.body);

  res.status(201).json({
    success: true,
    message: "Notification sent successfully",
    data: notification,
  });
};

module.exports = {
  getMyNotifications,
  markAsRead,
  markAllAsRead,
  sendNotification,
};
