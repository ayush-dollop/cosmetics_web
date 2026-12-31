const express = require("express");
const paymentController = require("../controllers/payment.controller");
const asyncHandler = require("../middleware/asyncHandler");
const protect = require("../middleware/auth.middleware");
const adminOnly = require("../middleware/admin.middleware");

const router = express.Router();

// Public webhook route (called by payment gateway server)
router.post("/webhook", asyncHandler(paymentController.handlePaymentWebhook));

// Authenticated user payment verification
router.post("/verify", protect, asyncHandler(paymentController.verifyPayment));

// User payment history
router.get("/my-history", protect, asyncHandler(paymentController.getMyPayments));

// Admin: all payment audit logs
router.get("/admin/all", protect, adminOnly, asyncHandler(paymentController.getAllPayments));

module.exports = router;
