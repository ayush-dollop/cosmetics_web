const express = require("express");
const chatController = require("../controllers/chat.controller");
const asyncHandler = require("../middleware/asyncHandler");
const protect = require("../middleware/auth.middleware");
const adminOnly = require("../middleware/admin.middleware");
const { chatLimiter } = require("../middleware/rateLimiter.middleware");

const router = express.Router();

// Public guest AI beauty concierge
router.post("/guest", chatLimiter, asyncHandler(chatController.guestMessage));

router.use(protect);

// Customer & Admin send message
router.post("/message", chatLimiter, asyncHandler(chatController.sendMessage));

// Customer get own history
router.get("/my-messages", asyncHandler(chatController.getCustomerMessages));

// Admin conversations list
router.get("/admin/conversations", adminOnly, asyncHandler(chatController.getAdminConversations));

// Admin specific customer conversation
router.get("/admin/conversations/:userId", adminOnly, asyncHandler(chatController.getAdminConversationMessages));

module.exports = router;

