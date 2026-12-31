import { get, post, patch } from "./api";

export const orderService = {
  createOrder: (payload, idempotencyKey) => {
    const headers = idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {};
    return post("/orders", payload, { headers });
  },

  getMyOrders: () => get("/orders/my-orders"),

  getOrderById: (orderId) => get(`/orders/${orderId}`),

  cancelOrder: (orderId) => patch(`/orders/${orderId}/cancel`),

  requestReturn: (orderId, { reason, comments }) =>
    post(`/orders/${orderId}/return`, { reason, comments }),

  // Admin / Staff Operations
  getAllOrdersAdmin: () => get("/orders/admin/all"),

  updateOrderStatus: (orderId, status) =>
    patch(`/orders/admin/${orderId}/status`, { status }),

  reviewReturn: (orderId, { approved, rejectionReason }) =>
    patch(`/orders/admin/${orderId}/return-review`, { approved, rejectionReason }),
};

export default orderService;

