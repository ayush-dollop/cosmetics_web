const express = require("express");

const orderController = require("../controllers/order.controller");
const asyncHandler = require("../middleware/asyncHandler");
const protect = require("../middleware/auth.middleware");
const { managerOrAdmin, anyStaff } = require("../middleware/rbac.middleware");
const userOnly = require("../middleware/user.middleware");
const idempotency = require("../middleware/idempotency.middleware");

const router = express.Router();

router.get(
  "/admin/all",
  protect,
  anyStaff,
  asyncHandler(orderController.getAllOrders),
);

router.patch(
  "/admin/:id/status",
  protect,
  managerOrAdmin,
  asyncHandler(orderController.updateOrderStatus),
);

router.patch(
  "/admin/:id/return-review",
  protect,
  managerOrAdmin,
  asyncHandler(orderController.processReturnRefund),
);

router.post(
  "/",
  protect,
  userOnly,
  idempotency(),
  asyncHandler(orderController.createOrder),
);

router.get(
  "/my-orders",
  protect,
  userOnly,
  asyncHandler(orderController.getMyOrders),
);

router.get("/:id", protect, asyncHandler(orderController.getOrderById));

router.patch("/:id/cancel", protect, asyncHandler(orderController.cancelOrder));

router.post("/:id/return", protect, userOnly, asyncHandler(orderController.requestReturn));

module.exports = router;
