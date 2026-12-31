const express = require("express");
const couponController = require("../controllers/coupon.controller");
const asyncHandler = require("../middleware/asyncHandler");
const protect = require("../middleware/auth.middleware");
const adminOnly = require("../middleware/admin.middleware");

const router = express.Router();

// Public / User routes
router.get("/active", asyncHandler(couponController.getActiveCoupons));
router.post("/validate", protect, asyncHandler(couponController.validateCoupon));

// Admin routes
router.get("/admin/all", protect, adminOnly, asyncHandler(couponController.getAllCoupons));
router.post("/admin", protect, adminOnly, asyncHandler(couponController.createCoupon));
router.put("/admin/:id", protect, adminOnly, asyncHandler(couponController.updateCoupon));
router.delete("/admin/:id", protect, adminOnly, asyncHandler(couponController.deleteCoupon));

module.exports = router;

