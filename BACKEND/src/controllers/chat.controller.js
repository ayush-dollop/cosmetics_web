const ChatMessage = require("../models/chatMessage.model");
const User = require("../models/user.model");
const AppError = require("../utils/AppError");
const {
  generateConciergeReply,
  sanitizeChatMessage,
} = require("../services/chatBot.service");

// Public Guest AI Concierge reply (no DB persistence)
const guestMessage = async (req, res) => {
  const cleanText = sanitizeChatMessage(req.body?.text);
  const replyText = await generateConciergeReply({
    userId: null,
    text: cleanText,
  });

  res.status(200).json({
    success: true,
    data: {
      text: replyText,
    },
  });
};

// Send message (used by both Customer & Admin)
const sendMessage = async (req, res) => {
  const { text, userId } = req.body;
  const cleanText = sanitizeChatMessage(text);

  const senderRole = req.user.role === "admin" ? "admin" : "user";
  const currentUserId = req.user.id || req.user._id;
  let targetUser = currentUserId;

  if (senderRole === "admin") {
    if (!userId) {
      throw new AppError("Target customer userId is required for admin replies", 400);
    }
    targetUser = userId;
  }

  const message = await ChatMessage.create({
    sender: currentUserId,
    senderRole,
    conversationUser: targetUser,
    text: cleanText,
    isRead: false,
  });

  const populated = await ChatMessage.findById(message._id).populate(
    "sender",
    "name email avatar role"
  );

  let botReply = null;
  if (senderRole === "user") {
    try {
      const replyText = await generateConciergeReply({
        userId: currentUserId,
        text: cleanText,
      });
      const adminUser = await User.findOne({ role: "admin" }).select("_id");
      const botMessage = await ChatMessage.create({
        sender: adminUser?._id || currentUserId,
        senderRole: "admin",
        conversationUser: targetUser,
        text: replyText,
        isRead: true,
      });
      botReply = await ChatMessage.findById(botMessage._id).populate(
        "sender",
        "name email avatar role"
      );
    } catch (botError) {
      console.warn("Concierge auto-reply skipped:", botError.message);
    }
  }

  res.status(201).json({
    success: true,
    data: populated,
    botReply,
  });
};

// Customer: Get message history for signed-in user
const getCustomerMessages = async (req, res) => {
  const currentUserId = req.user.id || req.user._id;
  const messages = await ChatMessage.find({
    conversationUser: currentUserId,
  })
    .sort({ createdAt: 1 })
    .populate("sender", "name email avatar role");

  // Mark admin messages to this user as read
  await ChatMessage.updateMany(
    {
      conversationUser: currentUserId,
      senderRole: "admin",
      isRead: false,
    },
    { $set: { isRead: true } }
  );

  res.status(200).json({
    success: true,
    data: messages,
  });
};

// Admin: Get all conversations aggregated
const getAdminConversations = async (req, res) => {
  const conversations = await ChatMessage.aggregate([
    {
      $sort: { createdAt: -1 },
    },
    {
      $group: {
        _id: "$conversationUser",
        lastMessage: { $first: "$text" },
        lastMessageAt: { $first: "$createdAt" },
        lastSenderRole: { $first: "$senderRole" },
        unreadCount: {
          $sum: {
            $cond: [
              { $and: [{ $eq: ["$isRead", false] }, { $eq: ["$senderRole", "user"] }] },
              1,
              0,
            ],
          },
        },
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "_id",
        foreignField: "_id",
        as: "userInfo",
      },
    },
    {
      $unwind: "$userInfo",
    },
    {
      $project: {
        _id: 1,
        lastMessage: 1,
        lastMessageAt: 1,
        lastSenderRole: 1,
        unreadCount: 1,
        user: {
          _id: "$userInfo._id",
          name: "$userInfo.name",
          email: "$userInfo.email",
          avatar: "$userInfo.avatar",
          phone: "$userInfo.phone",
        },
      },
    },
    {
      $sort: { lastMessageAt: -1 },
    },
  ]);

  res.status(200).json({
    success: true,
    data: conversations,
  });
};

// Admin: Get messages with specific customer
const getAdminConversationMessages = async (req, res) => {
  const { userId } = req.params;

  const messages = await ChatMessage.find({
    conversationUser: userId,
  })
    .sort({ createdAt: 1 })
    .populate("sender", "name email avatar role");

  // Mark user messages as read by admin
  await ChatMessage.updateMany(
    {
      conversationUser: userId,
      senderRole: "user",
      isRead: false,
    },
    { $set: { isRead: true } }
  );

  const customer = await User.findById(userId).select("name email phone avatar shippingAddress createdAt");

  res.status(200).json({
    success: true,
    data: {
      messages,
      customer,
    },
  });
};

module.exports = {
  guestMessage,
  sendMessage,
  getCustomerMessages,
  getAdminConversations,
  getAdminConversationMessages,
};

