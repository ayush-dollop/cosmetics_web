const express = require("express");
const bannerController = require("../controllers/banner.controller");
const asyncHandler = require("../middleware/asyncHandler");
const protect = require("../middleware/auth.middleware");
const { managerOrAdmin } = require("../middleware/rbac.middleware");

const router = express.Router();

// Public routes
router.get("/", asyncHandler(bannerController.getActiveBanners));

// Admin/Manager CMS routes
router.get("/admin/all", protect, managerOrAdmin, asyncHandler(bannerController.getAllBanners));
router.post("/admin", protect, managerOrAdmin, asyncHandler(bannerController.createBanner));
router.put("/admin/:id", protect, managerOrAdmin, asyncHandler(bannerController.updateBanner));
router.delete("/admin/:id", protect, managerOrAdmin, asyncHandler(bannerController.deleteBanner));

module.exports = router;

