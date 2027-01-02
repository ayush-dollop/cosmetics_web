const express = require("express");
const journalController = require("../controllers/journal.controller");
const asyncHandler = require("../middleware/asyncHandler");
const protect = require("../middleware/auth.middleware");
const adminOnly = require("../middleware/admin.middleware");

const router = express.Router();

// Public Beauty Journal
router.get("/", asyncHandler(journalController.listPublishedArticles));
router.get("/admin/all", protect, adminOnly.requireRoles("manager"), asyncHandler(journalController.listAllArticlesAdmin));
router.get("/:slug", asyncHandler(journalController.getArticleBySlug));

// Admin CMS CRUD
router.post("/", protect, adminOnly.requireRoles("manager"), asyncHandler(journalController.createArticleAdmin));
router.patch("/:id", protect, adminOnly.requireRoles("manager"), asyncHandler(journalController.updateArticleAdmin));
router.delete("/:id", protect, adminOnly.requireRoles("manager"), asyncHandler(journalController.deleteArticleAdmin));

module.exports = router;
