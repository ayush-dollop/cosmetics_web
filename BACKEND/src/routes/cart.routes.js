const express = require("express");

const protect = require("../middleware/auth.middleware");
const asyncHandler = require("../middleware/asyncHandler");

const {
  getCart,
  addToCart,
  mergeGuestCart,
  updateCartItem,
  removeFromCart,
  clearCart,
} = require("../controllers/cart.controller");

const router = express.Router();

router.use(protect);

router.get("/", asyncHandler(getCart));

router.post("/merge", asyncHandler(mergeGuestCart));

router.post("/items", asyncHandler(addToCart));

router.patch(
  "/items/:productId",
  asyncHandler(updateCartItem)
);

router.delete(
  "/items/:productId",
  asyncHandler(removeFromCart)
);

router.delete("/", asyncHandler(clearCart));

module.exports = router;