const AuditLog = require("../models/auditLog.model");

/**
 * Get paginated audit logs with filters (Admin and Manager only)
 */
const getAuditLogs = async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip = (page - 1) * limit;

  const filter = {};
  if (req.query.action) {
    filter.action = req.query.action;
  }
  if (req.query.targetType) {
    filter.targetType = req.query.targetType;
  }
  if (req.query.performerRole) {
    filter.performerRole = req.query.performerRole;
  }

  const [logs, total] = await Promise.all([
    AuditLog.find(filter)
      .populate("performedBy", "name email role")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    AuditLog.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    total,
    page,
    totalPages: Math.ceil(total / limit),
    count: logs.length,
    data: logs,
  });
};

module.exports = {
  getAuditLogs,
};

