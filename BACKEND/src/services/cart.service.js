const mongoose = require("mongoose");
const Cart = require("../models/cart.model");
const Product = require("../models/product.model");
const AppError = require("../utils/AppError");

const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId }).populate("items.product");

  if (!cart) {
    cart = await Cart.create({
      user: userId,
      items: [],
    });
  }

  return cart;
};

const addToCart = async (userId, productId, quantity = 1) => {
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new AppError("Quantity must be at least 1", 400);
  }

  const product = await Product.findById(productId);

  if (!product) {
    throw new AppError("Product not found", 404);
  }

  if (product.stock < quantity) {
    throw new AppError("Insufficient stock", 400);
  }

  let cart = await Cart.findOne({ user: userId });

  if (!cart) {
    cart = await Cart.create({
      user: userId,
      items: [{ product: productId, quantity }],
    });
  } else {
    const existingItem = cart.items.find(
      (item) => item.product.toString() === productId
    );

    if (existingItem) {
      const newQuantity = existingItem.quantity + quantity;

      if (newQuantity > product.stock) {
        throw new AppError("Requested quantity exceeds available stock", 400);
      }

      existingItem.quantity = newQuantity;
    } else {
      cart.items.push({
        product: productId,
        quantity,
      });
    }

    await cart.save();
  }

  return Cart.findById(cart._id).populate("items.product");
};

const mergeGuestCart = async (userId, items) => {
  if (!Array.isArray(items) || items.length === 0) {
    return getOrCreateCart(userId);
  }

  const requestedQuantities = new Map();
  for (const item of items) {
    if (
      !item ||
      !mongoose.Types.ObjectId.isValid(item.productId) ||
      !Number.isInteger(item.quantity) ||
      item.quantity < 1 ||
      item.quantity > 50
    ) {
      throw new AppError("Guest cart contains an invalid item", 400);
    }

    const productId = String(item.productId);
    const quantity = (requestedQuantities.get(productId) || 0) + item.quantity;
    if (quantity > 50) {
      throw new AppError("Product quantity cannot exceed 50", 400);
    }
    requestedQuantities.set(productId, quantity);
  }

  const productIds = [...requestedQuantities.keys()];
  let cart = await Cart.findOne({ user: userId });
  const existingProductIds = (cart?.items || []).map((item) =>
    String(item.product),
  );
  const allProductIds = [...new Set([...productIds, ...existingProductIds])];
  const products = await Product.find({ _id: { $in: allProductIds } });
  const foundProductIds = new Set(products.map((product) => String(product._id)));
  if (productIds.some((productId) => !foundProductIds.has(productId))) {
    throw new AppError("One or more cart products were not found", 404);
  }

  const productMap = new Map(
    products.map((product) => [String(product._id), product]),
  );
  const quantities = new Map(
    (cart?.items || []).map((item) => [String(item.product), item.quantity]),
  );

  for (const [productId, quantity] of requestedQuantities) {
    const totalQuantity = (quantities.get(productId) || 0) + quantity;
    if (totalQuantity > productMap.get(productId).stock) {
      throw new AppError(
        `Requested quantity exceeds available stock for ${productMap.get(productId).name}`,
        400,
      );
    }
    quantities.set(productId, totalQuantity);
  }

  const itemsToSave = [...quantities]
    .filter(([productId]) => productMap.has(productId))
    .map(([product, quantity]) => ({ product, quantity }));

  if (!cart) {
    cart = await Cart.create({ user: userId, items: itemsToSave });
  } else {
    cart.items = itemsToSave;
    await cart.save();
  }

  return Cart.findById(cart._id).populate("items.product");
};

const removeFromCart = async (userId, productId) => {
  const cart = await Cart.findOne({ user: userId });

  if (!cart) {
    throw new AppError("Cart not found", 404);
  }

  cart.items = cart.items.filter(
    (item) => item.product.toString() !== productId
  );

  await cart.save();

  return Cart.findById(cart._id).populate("items.product");
};

const updateCartItem = async (userId, productId, quantity) => {
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new AppError("Quantity must be at least 1", 400);
  }

  const product = await Product.findById(productId);

  if (!product) {
    throw new AppError("Product not found", 404);
  }

  if (quantity > product.stock) {
    throw new AppError("Requested quantity exceeds available stock", 400);
  }

  const cart = await Cart.findOne({ user: userId });

  if (!cart) {
    throw new AppError("Cart not found", 404);
  }

  const item = cart.items.find(
    (item) => item.product.toString() === productId
  );

  if (!item) {
    throw new AppError("Product is not in cart", 404);
  }

  item.quantity = quantity;

  await cart.save();

  return Cart.findById(cart._id).populate("items.product");
};

const clearCart = async (userId) => {
  const cart = await Cart.findOne({ user: userId });

  if (!cart) {
    return null;
  }

  cart.items = [];

  await cart.save();

  return cart;
};

module.exports = {
  getOrCreateCart,
  addToCart,
  mergeGuestCart,
  removeFromCart,
  updateCartItem,
  clearCart,
};