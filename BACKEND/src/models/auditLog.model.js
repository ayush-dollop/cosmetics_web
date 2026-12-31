const mongoose = require("mongoose");

const auditLogSchema = new mongoose.Schema(
  {
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    performerRole: {
      type: String,
      required: true,
    },
    action: {
      type: String,
      required: true,
      trim: true,
      index: true, // e.g. "PRODUCT_CREATE", "STOCK_UPDATE", "ORDER_STATUS_UPDATE", "REFUND_PROCESSED", "ROLE_CHANGE"
    },
    targetType: {
      type: String,
      required: true,
      index: true, // e.g. "Product", "Order", "User", "Inventory", "Coupon", "Banner"
    },
    targetId: {
      type: String,
      default: "",
    },
    targetLabel: {
      type: String,
      default: "", // Friendly name or order number
    },
    details: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    ipAddress: {
      type: String,
      default: "127.0.0.1",
    },
  },
  {
    timestamps: true,
  }
);

auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ targetType: 1, targetId: 1 });

module.exports = mongoose.model("AuditLog", auditLogSchema);

