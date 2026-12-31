const Inventory = require("../models/inventory.model");
const Product = require("../models/product.model");
const AppError = require("../utils/AppError");

const getAllInventory = async () => {
  return Inventory.find()
    .populate("product", "name brand price image category stock")
    .sort({ availableStock: 1 });
};

const getLowStockAlerts = async () => {
  return Inventory.find({
    $expr: { $lte: ["$availableStock", "$lowStockThreshold"] },
  }).populate("product", "name brand image price");
};

const adjustStock = async ({ productId, quantity, type, note, warehouseLocation, userId }) => {
  if (!productId || typeof quantity !== "number") {
    throw new AppError("productId and valid numeric quantity are required", 400, "INVALID_INPUT");
  }

  let record = await Inventory.findOne({ product: productId });
  const product = await Product.findById(productId);

  if (!product) {
    throw new AppError("Product not found", 404, "PRODUCT_NOT_FOUND");
  }

  if (!record) {
    record = new Inventory({
      product: productId,
      sku: `SKU-${product.brand.substring(0, 3).toUpperCase()}-${Date.now().toString().slice(-4)}`,
      availableStock: product.stock || 0,
    });
  }

  const previousStock = record.availableStock;
  let newStock = previousStock;

  if (type === "restock") {
    newStock += quantity;
  } else if (type === "adjustment" || type === "damaged") {
    newStock = Math.max(0, previousStock + quantity);
  } else {
    newStock = Math.max(0, quantity);
  }

  record.availableStock = newStock;
  if (warehouseLocation) {
    record.warehouseLocation = warehouseLocation;
  }

  record.movements.push({
    type: type || "adjustment",
    quantity,
    previousStock,
    newStock,
    note: note || "Stock adjustment",
    performedBy: userId,
  });

  await record.save();

  // Sync Product model's stock field
  product.stock = newStock;
  await product.save();

  return record;
};

module.exports = {
  getAllInventory,
  getLowStockAlerts,
  adjustStock,
};

