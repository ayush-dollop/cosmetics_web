const express = require("express");

const adminController = require("../controllers/admin.controller");
const asyncHandler = require("../middleware/asyncHandler");
const protect = require("../middleware/auth.middleware");
const adminOnly = require("../middleware/admin.middleware");

const router = express.Router();

// All admin routes require authentication + admin role
router.use(protect, adminOnly);

// Get dashboard stats
router.get("/stats", asyncHandler(adminController.getStats));

// Get all users
router.get("/users", asyncHandler(adminController.getUsers));

// Promote user to admin
router.patch("/users/:id/promote", asyncHandler(adminController.promoteUser));

// Remove admin role
router.patch("/users/:id/remove-admin", asyncHandler(adminController.removeAdmin));

// Assign granular staff role (admin, manager, inventory, support, user)
router.patch("/users/:id/role", asyncHandler(adminController.assignRole));

module.exports = router;
