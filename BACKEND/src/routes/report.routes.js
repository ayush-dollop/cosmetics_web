const express = require("express");
const reportController = require("../controllers/report.controller");
const asyncHandler = require("../middleware/asyncHandler");
const protect = require("../middleware/auth.middleware");
const { managerOrAdmin } = require("../middleware/rbac.middleware");

const router = express.Router();

router.use(protect, managerOrAdmin);

router.get("/sales", asyncHandler(reportController.getSalesReport));
router.get("/sales/export-csv", asyncHandler(reportController.exportSalesReportCsv));

module.exports = router;

