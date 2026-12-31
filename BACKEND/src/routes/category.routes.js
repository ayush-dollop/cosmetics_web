const express = require("express");
const categoryController = require("../controllers/category.controller");
const asyncHandler = require("../middleware/asyncHandler");
const protect = require("../middleware/auth.middleware");
const adminOnly = require("../middleware/admin.middleware");

const router = express.Router();

// Public routes
router.get("/", asyncHandler(categoryController.getAllCategories));
router.get("/tree", asyncHandler(categoryController.getCategoryHierarchy));
router.get("/:slug", asyncHandler(categoryController.getCategoryBySlug));

// Admin routes
router.post("/", protect, adminOnly, asyncHandler(categoryController.createCategory));
router.put("/:id", protect, adminOnly, asyncHandler(categoryController.updateCategory));
router.delete("/:id", protect, adminOnly, asyncHandler(categoryController.deleteCategory));

module.exports = router;

