const express = require("express");
const notificationController = require("../controllers/notification.controller");
const asyncHandler = require("../middleware/asyncHandler");
const protect = require("../middleware/auth.middleware");
const adminOnly = require("../middleware/admin.middleware");

const router = express.Router();

router.use(protect);

router.get("/my", asyncHandler(notificationController.getMyNotifications));
router.patch("/:id/read", asyncHandler(notificationController.markAsRead));
router.patch("/read-all", asyncHandler(notificationController.markAllAsRead));

// Admin route to trigger notification
router.post("/send", adminOnly, asyncHandler(notificationController.sendNotification));

module.exports = router;

