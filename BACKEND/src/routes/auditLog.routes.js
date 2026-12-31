const express = require("express");
const auditLogController = require("../controllers/auditLog.controller");
const asyncHandler = require("../middleware/asyncHandler");
const protect = require("../middleware/auth.middleware");
const { managerOrAdmin } = require("../middleware/rbac.middleware");

const router = express.Router();

router.use(protect, managerOrAdmin);

router.get("/", asyncHandler(auditLogController.getAuditLogs));

module.exports = router;

