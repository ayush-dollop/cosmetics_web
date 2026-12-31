import { get, post } from "./api";

export const inventoryService = {
  getAllInventory: () => get("/inventory"),

  getLowStockAlerts: () => get("/inventory/alerts"),

  adjustStock: ({ productId, quantity, type, note, warehouseLocation }) =>
    post("/inventory/adjust", {
      productId,
      quantity,
      type,
      note,
      warehouseLocation,
    }),
};

export default inventoryService;

