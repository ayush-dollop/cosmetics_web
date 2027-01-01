const AuditLog = require("../models/auditLog.model");

/**
 * Non-blocking helper to record audit logs for critical actions
 */
const recordAuditLog = async ({
  req,
  action,
  targetType,
  targetId = "",
  targetLabel = "",
  details = {},
}) => {
  try {
    const performedBy = req?.user?.id || req?.user?._id;
    const performerRole = req?.user?.role || "system";
    const ipAddress = req?.ip || req?.socket?.remoteAddress || "127.0.0.1";

    if (!performedBy) return;

    await AuditLog.create({
      performedBy,
      performerRole,
      action,
      targetType,
      targetId: targetId.toString(),
      targetLabel,
      details,
      ipAddress,
    });
  } catch (err) {
    // Audit log failure should never crash the main transaction
    console.error("Failed to write audit log:", err.message);
  }
};

module.exports = {
  recordAuditLog,
};

