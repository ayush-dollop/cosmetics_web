const AppError = require("../utils/AppError");

const ADMIN_EQUIVALENTS = ["admin", "super_admin"];
const STAFF_ROLES = [
  "super_admin",
  "admin",
  "manager",
  "order_manager",
  "inventory",
  "support",
];

const adminOnly = (req, res, next) => {
  if (!req.user || !ADMIN_EQUIVALENTS.includes(req.user.role)) {
    return next(new AppError("Admin access required", 403));
  }
  next();
};

const requireRoles = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    return next(new AppError("Authentication required", 401));
  }
  if (
    ADMIN_EQUIVALENTS.includes(req.user.role) ||
    allowedRoles.includes(req.user.role)
  ) {
    return next();
  }
  return next(new AppError("Insufficient role permissions", 403));
};

const requirePermission = (permission) => (req, res, next) => {
  if (!req.user) {
    return next(new AppError("Authentication required", 401));
  }
  if (ADMIN_EQUIVALENTS.includes(req.user.role)) {
    return next();
  }
  if (Array.isArray(req.user.permissions) && req.user.permissions.includes(permission)) {
    return next();
  }
  return next(new AppError(`Missing permission: ${permission}`, 403));
};

adminOnly.requireRoles = requireRoles;
adminOnly.requirePermission = requirePermission;
adminOnly.STAFF_ROLES = STAFF_ROLES;

module.exports = adminOnly;
