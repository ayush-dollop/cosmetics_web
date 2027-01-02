import { useState, useEffect, useCallback, useMemo } from "react";
import {
  FiShield,
  FiRefreshCw,
} from "react-icons/fi";
import { get } from "../../services/api";
import CustomSelect from "../../components/common/CustomSelect/CustomSelect";
import Pagination from "../../components/common/Pagination/Pagination";

const ITEMS_PER_PAGE = 10;

export default function AdminAuditLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [, setError] = useState("");
  const [actionFilter, setActionFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(logs.length / ITEMS_PER_PAGE));
  const paginatedLogs = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return logs.slice(start, start + ITEMS_PER_PAGE);
  }, [logs, currentPage]);

  const fetchLogs = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const url = actionFilter
        ? `/audit-logs?action=${actionFilter}`
        : `/audit-logs`;
      const res = await get(url);
      setLogs(res?.data || []);
    } catch (err) {
      setError(err.message || "Failed to load audit logs");
    } finally {
      setLoading(false);
    }
  }, [actionFilter]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const getActionBadge = (action) => {
    if (action.includes("CREATE")) {
      return "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800";
    }
    if (action.includes("DELETE") || action.includes("CANCEL")) {
      return "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800";
    }
    if (action.includes("ROLE") || action.includes("REFUND")) {
      return "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/40 dark:text-purple-300 dark:border-purple-800";
    }
    return "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800";
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <FiShield className="text-slate-800 dark:text-slate-200" />
            Security Audit Trail & Activity Logs
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Tamper-resistant audit history recording backoffice changes, refunds, stock adjustments, and staff actions.
          </p>
        </div>

        <button
          onClick={fetchLogs}
          className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition"
        >
          <FiRefreshCw className={loading ? "animate-spin" : ""} />
          Refresh Trail
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] p-4 shadow-2xs">
        <label className="text-xs font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#D6CCC2]">
          Filter Action:
        </label>
        <CustomSelect
          ariaLabel="Filter Audit Action"
          value={actionFilter}
          onChange={(val) => {
            setActionFilter(val);
            setCurrentPage(1);
          }}
          className="w-full sm:w-64"
          options={[
            { value: "", label: "All Staff Actions" },
            { value: "ROLE_CHANGED", label: "Staff Role Changes" },
            { value: "ORDER_STATUS_CHANGED", label: "Order Status Modifications" },
            { value: "RETURN_REFUND_APPROVED", label: "Refund Approvals" },
            { value: "ORDER_CANCELLED", label: "Order Cancellations" },
            { value: "APPOINTMENT_STATUS_UPDATED", label: "Appointment Status Updates" },
            { value: "BANNER_CREATED", label: "CMS Banner Updates" },
          ]}
        />
      </div>

      {/* Audit Log Table */}
      <div className="rounded-2xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Operator</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Target Entity</th>
                <th className="py-3 px-4">Target ID / Label</th>
                <th className="py-3 px-4">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-400">
                    Loading security audit trail...
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-400">
                    No matching audit log entries found.
                  </td>
                </tr>
              ) : (
                paginatedLogs.map((log) => (
                  <tr
                    key={log._id}
                    className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition font-mono"
                  >
                    <td className="py-3 px-4 text-slate-500 dark:text-slate-400 whitespace-nowrap text-[11px]">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>

                    <td className="py-3 px-4 font-sans">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {log.performedBy?.name || "System Staff"}
                        </span>
                        <span className="text-[10px] px-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 uppercase">
                          {log.performerRole}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        {log.performedBy?.email}
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold border ${getActionBadge(
                          log.action
                        )}`}
                      >
                        {log.action}
                      </span>
                    </td>

                    <td className="py-3 px-4 font-sans text-slate-700 dark:text-slate-300">
                      {log.targetType}
                    </td>

                    <td className="py-3 px-4 text-slate-600 dark:text-slate-400 text-[11px]">
                      {log.targetLabel || log.targetId || "N/A"}
                    </td>

                    <td className="py-3 px-4 text-slate-400 text-[11px]">
                      {log.ipAddress || "127.0.0.1"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {!loading && totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          itemsPerPage={ITEMS_PER_PAGE}
          totalItems={logs.length}
        />
      )}
    </div>
  );
}

