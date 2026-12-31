const adminService = require("../services/admin.service");

const getStats = async (req, res) => {
  const stats = await adminService.getDashboardStats();

  res.status(200).json({
    success: true,
    data: stats,
  });
};

const getUsers = async (req, res) => {
  const users = await adminService.getAllUsers();

  res.status(200).json({
    success: true,
    data: users,
  });
};

const promoteUser = async (req, res) => {
  const user = await adminService.promoteUserToAdmin(
    req.params.id
  );

  res.status(200).json({
    success: true,
    message: "User promoted to admin successfully",
    data: user,
  });
};

const removeAdmin = async (req, res) => {
  const user = await adminService.removeAdminRole(
    req.params.id,
    req.user.id,
  );

  res.status(200).json({
    success: true,
    message: "Admin role removed successfully",
    data: user,
  });
};

const assignRole = async (req, res) => {
  const { role } = req.body;
  const user = await adminService.updateUserRole(
    req.params.id,
    role,
    req.user.id
  );

  const { recordAuditLog } = require("../services/auditLog.service");
  recordAuditLog({
    req,
    action: "ROLE_CHANGED",
    targetType: "User",
    targetId: user.id,
    targetLabel: `${user.name} (${user.email})`,
    details: { previousRole: user.previousRole, newRole: user.role },
  });

  res.status(200).json({
    success: true,
    message: `Role updated to ${user.role} successfully`,
    data: user,
  });
};

module.exports = {
  getStats,
  getUsers,
  promoteUser,
  removeAdmin,
  assignRole,
};
