const Order = require("../models/order.model");
const AppError = require("../utils/AppError");

/**
 * Get comprehensive aggregated sales reports for custom date ranges
 */
const getSalesReport = async (req, res) => {
  const { startDate, endDate } = req.query;

  const dateFilter = {};
  if (startDate) {
    dateFilter.$gte = new Date(startDate);
  }
  if (endDate) {
    dateFilter.$lte = new Date(new Date(endDate).setHours(23, 59, 59, 999));
  }

  const query = {};
  if (startDate || endDate) {
    query.createdAt = dateFilter;
  }

  const orders = await Order.find(query)
    .populate("user", "name email")
    .sort({ createdAt: -1 });

  let totalRevenue = 0;
  let paidOrdersCount = 0;
  const paymentMethods = {};
  const statusCounts = {};
  const dailyData = {};
  const productSalesMap = {};

  orders.forEach((order) => {
    // Status counts
    statusCounts[order.status] = (statusCounts[order.status] || 0) + 1;

    // Payment methods
    const method = order.paymentMethod || "cod";
    paymentMethods[method] = (paymentMethods[method] || 0) + 1;

    // Revenue calculation (only non-cancelled, non-refunded or paid orders)
    if (order.status !== "cancelled" && order.paymentStatus !== "refunded") {
      totalRevenue += order.total || 0;
      paidOrdersCount += 1;
    }

    // Daily breakdown
    const dateKey = order.createdAt.toISOString().slice(0, 10);
    if (!dailyData[dateKey]) {
      dailyData[dateKey] = { date: dateKey, revenue: 0, orders: 0 };
    }
    dailyData[dateKey].orders += 1;
    if (order.status !== "cancelled" && order.paymentStatus !== "refunded") {
      dailyData[dateKey].revenue += order.total || 0;
    }

    // Top selling products aggregation
    (order.items || []).forEach((item) => {
      const pName = item.name || "Item";
      if (!productSalesMap[pName]) {
        productSalesMap[pName] = { name: pName, quantity: 0, totalRevenue: 0 };
      }
      productSalesMap[pName].quantity += item.quantity || 1;
      productSalesMap[pName].totalRevenue += item.itemTotal || (item.price * item.quantity);
    });
  });

  const topProducts = Object.values(productSalesMap)
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5);

  const dailyTrajectory = Object.values(dailyData).sort((a, b) =>
    a.date.localeCompare(b.date)
  );

  const averageOrderValue =
    paidOrdersCount > 0 ? Math.round(totalRevenue / paidOrdersCount) : 0;

  res.status(200).json({
    success: true,
    data: {
      summary: {
        totalOrders: orders.length,
        paidOrdersCount,
        totalRevenue,
        averageOrderValue,
      },
      statusCounts,
      paymentMethods,
      topProducts,
      dailyTrajectory,
    },
  });
};

/**
 * Export sales data to CSV format
 */
const exportSalesReportCsv = async (req, res) => {
  const { startDate, endDate } = req.query;

  const dateFilter = {};
  if (startDate) dateFilter.$gte = new Date(startDate);
  if (endDate) dateFilter.$lte = new Date(new Date(endDate).setHours(23, 59, 59, 999));

  const query = {};
  if (startDate || endDate) query.createdAt = dateFilter;

  const orders = await Order.find(query)
    .populate("user", "name email")
    .sort({ createdAt: -1 });

  // Build CSV string
  const headers = [
    "Order ID",
    "Order Number",
    "Date",
    "Customer Name",
    "Customer Email",
    "Items Count",
    "Total (INR)",
    "Payment Method",
    "Payment Status",
    "Order Status",
  ];

  const escapeCsv = (str) => `"${String(str || "").replace(/"/g, '""')}"`;

  const rows = orders.map((order) => [
    order._id,
    order.orderNumber,
    order.createdAt.toISOString().slice(0, 10),
    order.shippingAddress?.fullName || order.user?.name || "Customer",
    order.user?.email || "N/A",
    (order.items || []).reduce((acc, it) => acc + it.quantity, 0),
    order.total,
    order.paymentMethod,
    order.paymentStatus,
    order.status,
  ]);

  const csvContent = [
    headers.join(","),
    ...rows.map((row) => row.map(escapeCsv).join(",")),
  ].join("\n");

  res.setHeader("Content-Type", "text/csv");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="sales-report-${Date.now()}.csv"`
  );
  res.status(200).send(csvContent);
};

module.exports = {
  getSalesReport,
  exportSalesReportCsv,
};

