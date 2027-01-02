import { useState, useEffect, useCallback } from "react";
import {
  FiDownload,
  FiTrendingUp,
  FiCalendar,
  FiDollarSign,
  FiShoppingBag,
} from "react-icons/fi";
import { get } from "../../services/api";

const getDefaultStartDate = () =>
  new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
const getDefaultEndDate = () => new Date().toISOString().slice(0, 10);

export default function AdminReports() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState(getDefaultStartDate);
  const [endDate, setEndDate] = useState(getDefaultEndDate);

  const fetchReport = useCallback(async () => {
    try {
      setLoading(true);
      const res = await get(`/reports/sales?startDate=${startDate}&endDate=${endDate}`);
      setReport(res?.data || null);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate]);

  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

  const handleDownloadCsv = () => {
    const base = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";
    const csvUrl = `${base}/reports/sales/export-csv?startDate=${startDate}&endDate=${endDate}`;
    window.open(csvUrl, "_blank");
  };

  const summary = report?.summary || {
    totalRevenue: 0,
    totalOrders: 0,
    averageOrderValue: 0,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Sales Reports & Business Intelligence
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Aggregated revenue analytics, top performing cosmetic SKUs, and exportable financial logs.
          </p>
        </div>

        <button
          onClick={handleDownloadCsv}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition shadow-sm"
        >
          <FiDownload />
          Export Sales CSV
        </button>
      </div>

      {/* Date Filter Toolbar */}
      <div className="flex flex-wrap items-center gap-3 p-4 rounded-2xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] shadow-2xs">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#D6CCC2]">
          <FiCalendar className="text-[#D9A6A0]" />
          <span>Report Period:</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="h-9 px-3 text-xs rounded-xl border border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2] dark:bg-[#120E0D] text-[#242120] dark:text-[#FAF7F2] outline-none focus:border-[#D9A6A0]"
          />
          <span className="text-xs text-[#242120]/50 dark:text-[#9E9188]">to</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="h-9 px-3 text-xs rounded-xl border border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2] dark:bg-[#120E0D] text-[#242120] dark:text-[#FAF7F2] outline-none focus:border-[#D9A6A0]"
          />
        </div>

        <div className="flex items-center gap-2 sm:ml-auto">
          <button
            onClick={() => {
              setStartDate(new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10));
              setEndDate(new Date().toISOString().slice(0, 10));
            }}
            className="px-3 py-1.5 text-[11px] font-semibold rounded-xl border border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2] dark:bg-[#120E0D] hover:border-[#D9A6A0] text-[#3B2926] dark:text-[#D6CCC2] transition cursor-pointer"
          >
            Last 7 Days
          </button>
          <button
            onClick={() => {
              setStartDate(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10));
              setEndDate(new Date().toISOString().slice(0, 10));
            }}
            className="px-3 py-1.5 text-[11px] font-semibold rounded-xl border border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2] dark:bg-[#120E0D] hover:border-[#D9A6A0] text-[#3B2926] dark:text-[#D6CCC2] transition cursor-pointer"
          >
            Last 30 Days
          </button>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Total Sales Revenue</span>
            <FiDollarSign className="text-emerald-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            ₹{summary.totalRevenue.toLocaleString("en-IN")}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Excludes refunds & cancellations</div>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Orders Placed</span>
            <FiShoppingBag className="text-blue-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            {summary.totalOrders}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Across selected period</div>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Average Order Value (AOV)</span>
            <FiTrendingUp className="text-indigo-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            ₹{summary.averageOrderValue.toLocaleString("en-IN")}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Per paid customer checkout</div>
        </div>
      </div>

      {/* Top Selling Products */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
          Top Performing Cosmetics & Skincare
        </h3>

        {loading ? (
          <div className="py-8 text-center text-xs text-slate-400">Calculating report...</div>
        ) : (report?.topProducts || []).length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">
            No sales recorded in the selected period.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {report.topProducts.map((p, idx) => (
              <div key={idx} className="py-2.5 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold flex items-center justify-center text-[10px]">
                    #{idx + 1}
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-white">{p.name}</span>
                </div>

                <div className="flex items-center gap-4">
                  <span className="text-slate-500 dark:text-slate-400">
                    {p.quantity} units sold
                  </span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    ₹{p.totalRevenue.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

