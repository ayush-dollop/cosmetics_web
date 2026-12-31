import { get, patch } from "./api";

export const adminService = {
  getDashboardStats: () => get("/admin/stats"),

  getUsers: () => get("/admin/users"),

  updateUserRole: (userId, role) =>
    patch(`/admin/users/${userId}/role`, { role }),

  getAuditLogs: (params = "") =>
    get(`/audit-logs${params ? `?${params}` : ""}`),
};

export default adminService;

