const AppError = require("../utils/AppError");

/**
 * Granular Role-Based Access Control (RBAC) Middleware
 * Validates whether the authenticated user has one of the required roles.
 */
const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return next(new AppError("Authentication required", 401));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(
          `Access forbidden: Role '${req.user.role}' is not authorized to perform this action.`,
          403
        )
      );
    }

    next();
  };
};

// Common Staff role presets
const adminOnly = authorizeRoles("admin");
const managerOrAdmin = authorizeRoles("admin", "manager");
const inventoryStaff = authorizeRoles("admin", "manager", "inventory");
const supportStaff = authorizeRoles("admin", "manager", "support");
const anyStaff = authorizeRoles("admin", "manager", "inventory", "support");

module.exports = {
  authorizeRoles,
  adminOnly,
  managerOrAdmin,
  inventoryStaff,
  supportStaff,
  anyStaff,
};

