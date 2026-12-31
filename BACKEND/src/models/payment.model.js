const mongoose = require("mongoose");
const crypto = require("crypto");

const createTransactionId = () => {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const rand = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `TXN-${date}-${rand}`;
};

const paymentSchema = new mongoose.Schema(
  {
    transactionId: {
      type: String,
      unique: true,
      default: createTransactionId,
      index: true,
    },
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      default: "INR",
      uppercase: true,
    },
    gateway: {
      type: String,
      enum: ["razorpay", "stripe", "cod", "upi", "card", "wallet"],
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "success", "failed", "refunded", "cancelled"],
      default: "pending",
      index: true,
    },
    paymentMethod: {
      type: String,
      default: "online",
    },
    gatewayPaymentId: {
      type: String,
      trim: true,
      sparse: true,
    },
    gatewayOrderId: {
      type: String,
      trim: true,
      sparse: true,
    },
    gatewaySignature: {
      type: String,
      trim: true,
      select: false, // Security: never expose raw verification signatures in normal queries
    },
    failureReason: {
      type: String,
      default: "",
    },
    refundDetails: {
      refundId: String,
      amount: Number,
      reason: String,
      refundedAt: Date,
    },
  },
  {
    timestamps: true,
  }
);

paymentSchema.index({ user: 1, createdAt: -1 });
paymentSchema.index({ order: 1, status: 1 });

module.exports = mongoose.model("Payment", paymentSchema);

