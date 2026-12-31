const cartService = require("../services/cart.service");

const getCart = async (req, res) => {
  const cart = await cartService.getOrCreateCart(req.user.id);

  res.status(200).json({
    success: true,
    data: cart,
  });
};

const addToCart = async (req, res) => {
  const { productId, quantity } = req.body;

  const cart = await cartService.addToCart(
    req.user.id,
    productId,
    quantity
  );

  res.status(200).json({
    success: true,
    message: "Product added to cart",
    data: cart,
  });
};

const mergeGuestCart = async (req, res) => {
  const cart = await cartService.mergeGuestCart(req.user.id, req.body.items);

  res.status(200).json({
    success: true,
    message: "Guest cart merged successfully",
    data: cart,
  });
};

const updateCartItem = async (req, res) => {
  const { productId } = req.params;
  const { quantity } = req.body;

  const cart = await cartService.updateCartItem(
    req.user.id,
    productId,
    quantity
  );

  res.status(200).json({
    success: true,
    message: "Cart updated successfully",
    data: cart,
  });
};

const removeFromCart = async (req, res) => {
  const { productId } = req.params;

  const cart = await cartService.removeFromCart(
    req.user.id,
    productId
  );

  res.status(200).json({
    success: true,
    message: "Product removed from cart",
    data: cart,
  });
};

const clearCart = async (req, res) => {
  const cart = await cartService.clearCart(req.user.id);

  res.status(200).json({
    success: true,
    message: "Cart cleared successfully",
    data: cart,
  });
};

module.exports = {
  getCart,
  addToCart,
  mergeGuestCart,
  updateCartItem,
  removeFromCart,
  clearCart,
};