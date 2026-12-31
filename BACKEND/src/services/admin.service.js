const User = require("../models/user.model");
const Product = require("../models/product.model");
const Order = require("../models/order.model");
const AppError = require("../utils/AppError");

const getAllUsers = async () => {
  const users = await User.find()
    .select("-password")
    .sort({ createdAt: -1 });

  return users;
};

const getDashboardStats = async () => {
  const [totalUsers, totalProducts, lowStockProducts, orders] = await Promise.all([
    User.countDocuments({ role: "user" }),
    Product.countDocuments(),
    Product.find({ stock: { $lte: 5 } }).select("name brand stock price category image").limit(8),
    Order.find().sort({ createdAt: -1 }).populate("user", "name email avatar"),
  ]);

  const totalOrders = orders.length;
  const pendingOrders = orders.filter((o) => o.status === "pending").length;
  const totalRevenue = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + (Number(o.total) || 0), 0);

  const recentOrders = orders.slice(0, 6);

  return {
    totalRevenue,
    totalOrders,
    pendingOrders,
    totalProducts,
    lowStockCount: lowStockProducts.length,
    totalUsers,
    recentOrders,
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
