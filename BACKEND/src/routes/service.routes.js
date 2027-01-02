const express = require("express");
const serviceController = require("../controllers/service.controller");
const asyncHandler = require("../middleware/asyncHandler");
const protect = require("../middleware/auth.middleware");
const adminOnly = require("../middleware/admin.middleware");

const router = express.Router();

// Public catalog
router.get("/", asyncHandler(serviceController.listPublicServices));
router.get("/admin/all", protect, adminOnly.requireRoles("manager"), asyncHandler(serviceController.listAllServicesAdmin));
router.get("/:id", asyncHandler(serviceController.getServiceByIdOrSlug));

// Staff / Admin management
router.post("/", protect, adminOnly.requireRoles("manager"), asyncHandler(serviceController.createService));
router.patch("/:id", protect, adminOnly.requireRoles("manager"), asyncHandler(serviceController.updateService));
router.delete("/:id", protect, adminOnly.requireRoles("manager"), asyncHandler(serviceController.deleteService));

module.exports = router;
