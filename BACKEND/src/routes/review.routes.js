const express = require("express");
const reviewController = require("../controllers/review.controller");
const asyncHandler = require("../middleware/asyncHandler");
const protect = require("../middleware/auth.middleware");
const adminOnly = require("../middleware/admin.middleware");

const router = express.Router();

// Admin: View all reviews for moderation
router.get("/admin/all", protect, adminOnly.requireRoles("manager"), asyncHandler(reviewController.getAllReviewsAdmin));

// Public: View featured reviews for landing page
router.get("/featured", asyncHandler(reviewController.getFeaturedReviews));

// Public: View product reviews
router.get("/product/:productId", asyncHandler(reviewController.getProductReviews));

// Protected: Submit or delete review
router.post("/product/:productId", protect, asyncHandler(reviewController.submitReview));
router.delete("/:id", protect, asyncHandler(reviewController.deleteReview));

module.exports = router;

