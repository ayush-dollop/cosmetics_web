const ChatMessage = require("../models/chatMessage.model");
const User = require("../models/user.model");
const AppError = require("../utils/AppError");

// Send message (used by both Customer & Admin)
const sendMessage = async (req, res) => {
  const { text, userId } = req.body;

  if (!text || !text.trim()) {
    throw new AppError("Message text is required", 400);
  }

  const senderRole = req.user.role === "admin" ? "admin" : "user";
  let targetUser = req.user._id;

  if (senderRole === "admin") {
    if (!userId) {
      throw new AppError("Target customer userId is required for admin replies", 400);
    }
    targetUser = userId;
  }

  const message = await ChatMessage.create({
    sender: req.user._id,
    senderRole,
    conversationUser: targetUser,
    text: text.trim(),
    isRead: false,
  });

  const populated = await ChatMessage.findById(message._id).populate(
    "sender",
    "name email avatar role"
  );

  res.status(201).json({
    success: true,
    data: populated,
  });
};

// Customer: Get message history for signed-in user
const getCustomerMessages = async (req, res) => {
  const messages = await ChatMessage.find({
    conversationUser: req.user._id,
  })
    .sort({ createdAt: 1 })
    .populate("sender", "name email avatar role");

  // Mark admin messages to this user as read
  await ChatMessage.updateMany(
    {
      conversationUser: req.user._id,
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
  sendMessage,
  getCustomerMessages,
  getAdminConversations,
  getAdminConversationMessages,
};

