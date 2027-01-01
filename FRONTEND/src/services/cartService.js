import { del, get, patch, post } from "./api.js";
import { getStoredToken } from "./authStorage.js";

let guestCartMergePromise = null;

const getCartItemId = (item = {}) => item.productId || item._id || item.id;

const normalizeCartItem = (item = {}) => {
  const id = getCartItemId(item);
  return {
    ...item,
    id,
    productId: item.productId || id,
    _id: item._id || id,
  };
};

const readLocalCart = () => {
  try {
    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    return Array.isArray(cart) ? cart.map(normalizeCartItem) : [];
  } catch {
    return [];
  }
};

const writeLocalCart = (cart) => {
  localStorage.setItem("cart", JSON.stringify(cart));
};

const notifyCartChanged = () => {
  window.dispatchEvent(new Event("cart-updated"));
};

const normalizeServerCart = (response) => {
  const cart = response?.data?.data || response?.data || response;
  const items = Array.isArray(cart?.items) ? cart.items : [];

  return items
    .filter((item) => item.product && typeof item.product === "object")
    .map((item) => {
      const product = item.product;
      const id = product._id || product.id;
      return normalizeCartItem({ ...product, id, productId: id, quantity: item.quantity });
    });
};

export const getCart = async () => {
  if (getStoredToken()) {
    if (guestCartMergePromise) return guestCartMergePromise;

    const guestItems = readLocalCart();
    if (guestItems.length) {
      guestCartMergePromise = (async () => {
        const response = await post("/cart/merge", {
          items: guestItems.map((item) => ({
            productId: getCartItemId(item),
            quantity: item.quantity,
          })),
        });
        writeLocalCart([]);
        return normalizeServerCart(response);
      })();

      try {
        return await guestCartMergePromise;
      } finally {
        guestCartMergePromise = null;
      }
    }

    return normalizeServerCart(await get("/cart"));
  }

  return readLocalCart();
};

export const addToCart = async (product, quantity = 1) => {
  const productId = product?._id || product?.id;
  const qty = Math.max(1, Math.min(50, Number(quantity) || 1));
  if (!productId) throw new Error("A valid product is required.");

  if (getStoredToken()) {
    const response = await post("/cart/items", { productId, quantity: qty });
    const cart = normalizeServerCart(response);
    notifyCartChanged();
    return cart;
  }

  const cart = readLocalCart();
  const existingItem = cart.find((item) => getCartItemId(item) === productId);

  if (existingItem) existingItem.quantity += qty;
  else cart.push({ ...product, id: productId, productId, _id: productId, quantity: qty });

  writeLocalCart(cart);
  notifyCartChanged();
  return cart;
};

export const removeFromCart = async (productId) => {
  if (getStoredToken()) {
    const response = await del(`/cart/items/${encodeURIComponent(productId)}`);
    const cart = normalizeServerCart(response);
    notifyCartChanged();
    return cart;
  }

  const cart = readLocalCart().filter((item) => getCartItemId(item) !== productId);
  writeLocalCart(cart);
  notifyCartChanged();
  return cart;
};

export const updateQuantity = async (productId, quantity) => {
  if (getStoredToken()) {
    const response = await patch(`/cart/items/${encodeURIComponent(productId)}`, { quantity });
    const cart = normalizeServerCart(response);
    notifyCartChanged();
    return cart;
  }

  const cart = readLocalCart();
  const item = cart.find((entry) => getCartItemId(entry) === productId);

  if (item) {
    if (quantity <= 0) return removeFromCart(productId);
    item.quantity = quantity;
  }

  writeLocalCart(cart);
  notifyCartChanged();
  return cart;
};

export const clearCart = async () => {
  if (getStoredToken()) {
    const response = await del("/cart");
    const cart = normalizeServerCart(response);
    notifyCartChanged();
    return cart;
  }

  writeLocalCart([]);
  notifyCartChanged();
  return [];
};

export const getCartTotal = () => {
  const cart = readLocalCart();
  return cart.reduce((total, item) => total + item.price * item.quantity, 0);
};

export const getCartCount = () => {
  const cart = readLocalCart();
  return cart.reduce((count, item) => count + item.quantity, 0);
};
