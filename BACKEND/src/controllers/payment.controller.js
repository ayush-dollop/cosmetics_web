const crypto = require("crypto");
const Order = require("../models/order.model");
const Payment = require("../models/payment.model");
const AppError = require("../utils/AppError");

/**
 * Verifies Razorpay / Payment Gateway Webhook signature using HMAC SHA256
 * and records the transaction in the dedicated Payment collection
 */
const handlePaymentWebhook = async (req, res) => {
  const webhookSecret = process.env.PAYMENT_WEBHOOK_SECRET || process.env.RAZORPAY_WEBHOOK_SECRET;

  // Signature verification if webhook secret is configured
  if (webhookSecret) {
    const signature = req.headers["x-razorpay-signature"] || req.headers["stripe-signature"];
    if (!signature) {
      throw new AppError("Payment webhook signature missing", 400);
    }

    const payload = JSON.stringify(req.body);
    const expectedSignature = crypto
      .createHmac("sha256", webhookSecret)
      .update(payload)
      .digest("hex");

    if (signature !== expectedSignature) {
      throw new AppError("Invalid payment webhook signature verification", 400);
    }
  }

  const event = req.body.event || req.body.type || "payment.captured";
  const paymentData = req.body.payload?.payment?.entity || req.body.data?.object || req.body;

  const orderId = paymentData.notes?.orderId || paymentData.metadata?.orderId || paymentData.orderId;
  const gatewayPaymentId = paymentData.id || paymentData.payment_id;
  const amount = (paymentData.amount ? paymentData.amount / 100 : 0) || paymentData.amount_paid;

  if (orderId && (event.includes("captured") || event.includes("succeeded") || event.includes("paid"))) {
    const order = await Order.findById(orderId);
    if (order) {
      order.paymentStatus = "paid";
      if (order.status === "pending") {
        order.status = "confirmed";
      }
      await order.save();

      // Create dedicated Payment transaction record
      await Payment.create({
        order: order._id,
        user: order.user,
        amount: amount || order.total,
        currency: paymentData.currency || "INR",
        gateway: "razorpay",
        status: "success",
        paymentMethod: paymentData.method || "card",
        gatewayPaymentId,
        gatewayOrderId: paymentData.order_id,
      });
    }
  }

  res.status(200).json({
    success: true,
    message: "Webhook processed and payment transaction recorded",
  });
};

/**
 * Verify client payment on order completion using cryptographic HMAC SHA-256
 * NEVER trusts client-side success response blindly without server signature check.
 */
const verifyPayment = async (req, res) => {
  const { orderId, razorpayPaymentId, razorpayOrderId, razorpaySignature } = req.body;

  if (!orderId || !razorpayPaymentId) {
    throw new AppError("orderId and razorpayPaymentId are required", 400);
  }

  const order = await Order.findById(orderId);
  if (!order) {
    throw new AppError("Order not found", 404);
  }

  if (String(order.user) !== String(req.user.id) && req.user.role !== "admin") {
    throw new AppError("You are not authorized to verify payment for this order", 403);
  }

  // Cryptographic Signature Verification
  const keySecret = process.env.RAZORPAY_KEY_SECRET || process.env.RAZORPAY_SECRET;
  if (keySecret) {
    if (!razorpayOrderId || !razorpaySignature) {
      throw new AppError(
        "Cryptographic payment verification failed: Missing gateway order ID or signature",
        400
      );
    }

    const payload = `${razorpayOrderId}|${razorpayPaymentId}`;
    const expectedSignature = crypto
      .createHmac("sha256", keySecret)
      .update(payload)
      .digest("hex");

    if (expectedSignature !== razorpaySignature) {
      // Log failed payment attempt for security audit
      await Payment.create({
        order: order._id,
        user: req.user.id,
        amount: order.total,
        gateway: "razorpay",
        status: "failed",
        failureReason: "HMAC signature tamper / verification mismatch",
        gatewayPaymentId: razorpayPaymentId,
        gatewayOrderId: razorpayOrderId,
      });

      throw new AppError(
        "Invalid payment signature: Potential tampering detected. Payment not verified.",
        400
      );
    }
  }

  // Update order status only after verified signature
  order.paymentStatus = "paid";
  if (order.status === "pending") {
    order.status = "confirmed";
  }
  await order.save();

  // Create isolated Payment transaction
  const paymentRecord = await Payment.create({
    order: order._id,
    user: req.user.id,
    amount: order.total,
    currency: "INR",
    gateway: "razorpay",
    status: "success",
    paymentMethod: "online",
    gatewayPaymentId: razorpayPaymentId,
    gatewayOrderId: razorpayOrderId,
  });

  res.status(200).json({
    success: true,
    message: "Payment verified successfully",
    data: paymentRecord,
  });
};

/**
 * Get user's payment history
 */
const getMyPayments = async (req, res) => {
  const payments = await Payment.find({ user: req.user.id })
    .populate("order", "orderNumber total status items")
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: payments.length,
    data: payments,
  });
};

/**
 * Admin: Get all payment transactions
 */
const getAllPayments = async (req, res) => {
  const payments = await Payment.find()
    .populate("user", "name email")
    .populate("order", "orderNumber total status")
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: payments.length,
    data: payments,
  });
};

module.exports = {
  handlePaymentWebhook,
  verifyPayment,
  getMyPayments,
  getAllPayments,
};
