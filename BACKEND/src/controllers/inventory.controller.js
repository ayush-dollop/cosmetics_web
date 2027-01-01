const inventoryService = require("../services/inventory.service");

const getAllInventory = async (req, res) => {
  const inventory = await inventoryService.getAllInventory();
  res.status(200).json({
    success: true,
    count: inventory.length,
    data: inventory,
  });
};

const getLowStockAlerts = async (req, res) => {
  const items = await inventoryService.getLowStockAlerts();
  res.status(200).json({
    success: true,
    count: items.length,
    data: items,
  });
};

const adjustStock = async (req, res) => {
  const record = await inventoryService.adjustStock({
    ...req.body,
    userId: req.user.id || req.user._id,
  });

  res.status(200).json({
    success: true,
    message: "Inventory stock updated successfully",
    data: record,
  });
};

module.exports = {
  getAllInventory,
  getLowStockAlerts,
  adjustStock,
};
