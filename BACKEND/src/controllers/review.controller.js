const Review = require("../models/review.model");
const Product = require("../models/product.model");
const AppError = require("../utils/AppError");

// Get reviews for a product
const getProductReviews = async (req, res) => {
  const { productId } = req.params;

  const reviews = await Review.find({ product: productId })
    .populate("user", "name avatar")
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    data: reviews,
  });
};

// Add or update review for a product
const submitReview = async (req, res) => {
  const { productId } = req.params;
  const { rating, title, comment } = req.body;

  if (!rating || rating < 1 || rating > 5) {
    throw new AppError("Rating must be a number between 1 and 5", 400);
  }

  if (!comment || !comment.trim()) {
    throw new AppError("Review comment is required", 400);
  }

  const product = await Product.findById(productId);
  if (!product) {
    throw new AppError("Product not found", 404);
  }

  // Upsert: update existing review or create new
  const userId = req.user.id || req.user._id;
  const review = await Review.findOneAndUpdate(
    { product: productId, user: userId },
    { rating, title, comment: comment.trim() },
    { new: true, upsert: true, runValidators: true }
  );

  // Trigger average calculation
  await Review.calcAverageRating(product._id);

  const populated = await Review.findById(review._id).populate("user", "name avatar");

  res.status(201).json({
    success: true,
    message: "Review submitted successfully",
    data: populated,
  });
};

// Delete review
const deleteReview = async (req, res) => {
  const review = await Review.findById(req.params.id);

  if (!review) {
    throw new AppError("Review not found", 404);
  }

  // Only author or admin/manager can delete
  const userId = req.user.id || req.user._id;
  const isStaffModerator = ["admin", "super_admin", "manager"].includes(req.user.role);
  if (String(review.user) !== String(userId) && !isStaffModerator) {
    throw new AppError("Not authorized to remove this review", 403);
  }

  const productId = review.product;
  await Review.findByIdAndDelete(req.params.id);
  if (productId) {
    await Review.calcAverageRating(productId);
  }

  res.status(200).json({
    success: true,
    message: "Review removed successfully",
  });
};

// Get featured top-rated reviews for landing page
const getFeaturedReviews = async (req, res) => {
  const reviews = await Review.find({ rating: { $gte: 4 } })
    .populate("user", "name avatar")
    .populate("product", "name brand image price")
    .sort({ createdAt: -1 })
    .limit(6);

  res.status(200).json({
    success: true,
    data: reviews,
  });
};

// Admin: Get all reviews for moderation
const getAllReviewsAdmin = async (req, res) => {
  const reviews = await Review.find()
    .populate("user", "name email avatar")
    .populate("product", "name brand image price")
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: reviews.length,
    data: reviews,
  });
};

module.exports = {
  getProductReviews,
  getFeaturedReviews,
  getAllReviewsAdmin,
  submitReview,
  deleteReview,
};

