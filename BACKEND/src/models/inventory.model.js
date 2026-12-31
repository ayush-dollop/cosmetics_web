const mongoose = require("mongoose");

const stockMovementSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["restock", "order_deduction", "order_cancellation", "adjustment", "damaged"],
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
    },
    previousStock: Number,
    newStock: Number,
    referenceId: String, // e.g. orderId or restock receipt
    note: String,
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const inventorySchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      unique: true,
      index: true,
    },
    sku: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
      uppercase: true,
    },
    availableStock: {
      type: Number,
      default: 0,
      min: 0,
    },
    reservedStock: {
      type: Number,
      default: 0,
      min: 0,
    },
    lowStockThreshold: {
      type: Number,
      default: 5,
    },
    warehouseLocation: {
      type: String,
      default: "Central Distribution Center (Hub 1)",
      trim: true,
    },
    movements: [stockMovementSchema],
  },
  {
    timestamps: true,
  }
);

inventorySchema.virtual("totalStock").get(function () {
  return this.availableStock + this.reservedStock;
});

inventorySchema.virtual("isLowStock").get(function () {
  return this.availableStock <= this.lowStockThreshold;
});

inventorySchema.set("toObject", { virtuals: true });
inventorySchema.set("toJSON", { virtuals: true });

inventorySchema.index({ availableStock: 1 });
inventorySchema.index({ product: 1, availableStock: 1 });

module.exports = mongoose.model("Inventory", inventorySchema);

