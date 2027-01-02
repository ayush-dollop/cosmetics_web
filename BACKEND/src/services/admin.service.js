const User = require("../models/user.model");
const Product = require("../models/product.model");
const Order = require("../models/order.model");
const Appointment = require("../models/appointment.model");
const AppError = require("../utils/AppError");

const getAllUsers = async () => {
  const users = await User.find()
    .select("-password")
    .sort({ createdAt: -1 });

  return users;
};

const getDashboardStats = async () => {
  const [totalUsers, totalProducts, lowStockProducts, orders, pendingAppointments, totalAppointments, allProducts] =
    await Promise.all([
      User.countDocuments({ role: "user" }),
      Product.countDocuments(),
      Product.find({ stock: { $lte: 5 } }).select("name brand stock price category image").limit(8),
      Order.find().sort({ createdAt: -1 }).populate("user", "name email avatar"),
      Appointment.countDocuments({ status: "pending" }),
      Appointment.countDocuments(),
      Product.find().select("_id category").lean(),
    ]);

  const totalOrders = orders.length;
  const pendingOrders = orders.filter((o) => o.status === "pending").length;
  const pendingReturns = orders.filter((o) => o.status === "return_requested").length;
  const nonCancelledOrders = orders.filter((o) => o.status !== "cancelled");
  const totalRevenue = nonCancelledOrders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);

  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const chartOrders = orders
    .filter((o) => new Date(o.createdAt) >= thirtyDaysAgo)
    .map((o) => ({
      _id: o._id,
      createdAt: o.createdAt,
      total: Number(o.total) || 0,
      status: o.status,
    }));

  // Compute live category breakdown from non-cancelled order items
  const productCategoryMap = new Map(
    allProducts.map((p) => [String(p._id), p.category || "Beauty"])
  );
  const categoryStats = new Map();
  let totalCategoryRevenue = 0;

  for (const order of nonCancelledOrders) {
    const seenCategoriesInOrder = new Set();
    for (const item of order.items || []) {
      const cat = productCategoryMap.get(String(item.product)) || "Other";
      const itemRev = Number(item.itemTotal) || (Number(item.price) || 0) * (Number(item.quantity) || 1);
      totalCategoryRevenue += itemRev;
      const entry = categoryStats.get(cat) || { name: cat, orders: 0, revenue: 0 };
      entry.revenue += itemRev;
      if (!seenCategoriesInOrder.has(cat)) {
        entry.orders += 1;
        seenCategoriesInOrder.add(cat);
      }
      categoryStats.set(cat, entry);
    }
  }

  const categoryBreakdown = Array.from(categoryStats.values())
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5)
    .map((c) => ({
      ...c,
      share: totalCategoryRevenue > 0 ? Math.round((c.revenue / totalCategoryRevenue) * 100) : 0,
    }));

  const recentOrders = orders.slice(0, 6);

  return {
    totalRevenue,
    totalOrders,
    pendingOrders,
    pendingReturns,
    pendingAppointments,
    totalAppointments,
    totalProducts,
    lowStockCount: lowStockProducts.length,
    totalUsers,
    recentOrders,
    chartOrders,
    categoryBreakdown,
    lowStockProducts,
  };
};

const promoteUserToAdmin = async (userId) => {
  const user = await User.findById(userId).select("+tokenVersion");

  if (!user) {
    throw new AppError("User not found", 404);
  }

  if (user.role === "admin") {
    throw new AppError("User is already an admin", 400);
  }

  user.role = "admin";
  user.tokenVersion += 1;
  await user.save();

  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
};

const removeAdminRole = async (userId, actorId) => {
  if (String(userId) === String(actorId)) {
    throw new AppError("You cannot remove your own admin role", 403);
  }

  const user = await User.findById(userId).select("+tokenVersion");

  if (!user) {
    throw new AppError("User not found", 404);
  }

  if (user.role !== "admin") {
    throw new AppError("User is not an admin", 400);
  }

  const adminCount = await User.countDocuments({ role: "admin" });
  if (adminCount <= 1) {
    throw new AppError("The last admin account cannot be demoted", 400);
  }

  user.role = "user";
  user.tokenVersion += 1;
  await user.save();

  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
};

const updateUserRole = async (userId, newRole, actorId) => {
  const validRoles = ["user", "admin", "manager", "inventory", "support"];
  if (!validRoles.includes(newRole)) {
    throw new AppError(`Invalid role. Allowed roles: ${validRoles.join(", ")}`, 400);
  }

  if (String(userId) === String(actorId) && newRole !== "admin") {
    throw new AppError("You cannot downgrade your own role", 403);
  }

  const user = await User.findById(userId).select("+tokenVersion");
  if (!user) {
    throw new AppError("User not found", 404);
  }

  if (user.role === "admin" && newRole !== "admin") {
    const adminCount = await User.countDocuments({ role: "admin" });
    if (adminCount <= 1) {
      throw new AppError("The last admin account cannot be demoted", 400);
    }
  }

  const previousRole = user.role;
  user.role = newRole;
  user.tokenVersion += 1;
  await user.save();

  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    previousRole,
  };
};

module.exports = {
  getAllUsers,
  getDashboardStats,
  promoteUserToAdmin,
  removeAdminRole,
  updateUserRole,
};
