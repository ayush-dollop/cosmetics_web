const orderService = require("../services/order.service");
const { recordAuditLog } = require("../services/auditLog.service");

const createOrder = async (req, res) => {
  const { order, confirmationEmailSent } = await orderService.createOrder(
    req.user.id,
    req.body,
  );

  res.status(201).json({
    success: true,
    message: "Order placed successfully",
    data: order,
    confirmationEmailSent,
  });
};

const getMyOrders = async (req, res) => {
  const orders = await orderService.getMyOrders(req.user.id);

  res.status(200).json({
    success: true,
    message: "Orders fetched successfully",
    data: orders,
  });
};

const getOrderById = async (req, res) => {
  const isStaff = ["admin", "manager", "inventory", "support"].includes(
    req.user?.role,
  );
  const order = await orderService.getOrderById(
    req.params.id,
    req.user.id,
    isStaff,
  );

  res.status(200).json({
    success: true,
    message: "Order fetched successfully",
    data: order,
  });
};

const cancelOrder = async (req, res) => {
  const order = await orderService.cancelOrder(req.user.id, req.params.id);

  recordAuditLog({
    req,
    action: "ORDER_CANCELLED",
    targetType: "Order",
    targetId: order._id,
    targetLabel: order.orderNumber,
    details: { cancelledBy: req.user.role },
  });

  res.status(200).json({
    success: true,
    message: "Order cancelled successfully",
    data: order,
  });
};

const getAllOrders = async (req, res) => {
  const orders = await orderService.getAllOrders();

  res.status(200).json({
    success: true,
    message: "All orders fetched successfully",
    data: orders,
  });
};

const updateOrderStatus = async (req, res) => {
  const order = await orderService.updateOrderStatus(
    req.params.id,
    req.body.status,
  );

  recordAuditLog({
    req,
    action: "ORDER_STATUS_CHANGED",
    targetType: "Order",
    targetId: order._id,
    targetLabel: order.orderNumber,
    details: { newStatus: req.body.status },
  });

  res.status(200).json({
    success: true,
    message: "Order status updated successfully",
    data: order,
  });
};

const requestReturn = async (req, res) => {
  const { reason, comments } = req.body;
  const order = await orderService.requestReturn(
    req.params.id,
    req.user.id,
    reason,
    comments
  );

  res.status(200).json({
    success: true,
    message: "Return request submitted successfully",
    data: order,
  });
};

const processReturnRefund = async (req, res) => {
  const { approved, rejectionReason } = req.body;
  const order = await orderService.processReturnRefund(
    req.params.id,
    req.user,
    approved !== false,
    rejectionReason
  );

  recordAuditLog({
    req,
    action: approved !== false ? "RETURN_REFUND_APPROVED" : "RETURN_REFUND_REJECTED",
    targetType: "Order",
    targetId: order._id,
    targetLabel: order.orderNumber,
    details: { approved, rejectionReason, refundAmount: order.total },
  });

  res.status(200).json({
    success: true,
    message: approved !== false ? "Return approved and refund processed" : "Return request rejected",
    data: order,
  });
};

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
  getAllOrders,
  updateOrderStatus,
  requestReturn,
  processReturnRefund,
};
