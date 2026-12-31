const express = require("express");
const inventoryController = require("../controllers/inventory.controller");
const asyncHandler = require("../middleware/asyncHandler");
const protect = require("../middleware/auth.middleware");
const adminOnly = require("../middleware/admin.middleware");

const router = express.Router();

router.use(protect, adminOnly);

router.get("/", asyncHandler(inventoryController.getAllInventory));
router.get("/alerts", asyncHandler(inventoryController.getLowStockAlerts));
router.post("/adjust", asyncHandler(inventoryController.adjustStock));

module.exports = router;

