import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  FiTrendingUp,
  FiShoppingBag,
  FiPackage,
  FiUsers,
  FiAlertCircle,
  FiArrowUpRight,
  FiPlus,
  FiMessageSquare,
  FiCheckCircle,
  FiClock,
  FiRefreshCw,
  FiCalendar,
  FiRotateCcw,
} from "react-icons/fi";
import { get } from "../../services/api";
import SalesAreaChart from "../../components/admin/charts/SalesAreaChart.jsx";
import CategoryBreakdownChart from "../../components/admin/charts/CategoryBreakdownChart.jsx";

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    pendingOrders: 0,
    pendingReturns: 0,
    pendingAppointments: 0,
    totalAppointments: 0,
    totalProducts: 0,
    lowStockCount: 0,
    totalUsers: 0,
    recentOrders: [],
    chartOrders: [],
    categoryBreakdown: [],
    lowStockProducts: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const res = await get("/admin/stats");
      if (res?.success) {
        setStats(res.data);
      }
    } catch (err) {
      setError(err.message || "Unable to retrieve dashboard metrics.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const formatCurrency = (val) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "delivered":
        return {
          label: "Delivered",
          classes:
            "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800",
          dot: "bg-emerald-500",
        };
      case "shipped":
        return {
          label: "In Transit",
          classes:
            "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800",
          dot: "bg-blue-500",
        };
      case "confirmed":
        return {
          label: "Confirmed",
          classes:
            "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/40 dark:text-purple-300 dark:border-purple-800",
          dot: "bg-purple-500",
        };
      case "cancelled":
        return {
          label: "Cancelled",
          classes:
            "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800",
          dot: "bg-rose-500",
        };
      default:
        return {
          label: "Pending",
          classes:
            "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800",
          dot: "bg-amber-500",
        };
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-[#242120]/65 dark:text-[#D6CCC2]">
        <div className="w-8 h-8 border-2 border-[#EDE3D8] dark:border-[#362B27] border-t-[#3B2926] dark:border-t-[#D9A6A0] rounded-full animate-spin mb-3" />
        <p className="text-xs font-medium">Aggregating Lumina studio &amp; store metrics...</p>
      </div>
    );
  }

  const fulfillmentRate =
    stats.totalOrders > 0
      ? Math.round(
          ((stats.totalOrders - stats.pendingOrders) / stats.totalOrders) * 100
        )
      : 100;

  const avgOrderValue =
    stats.totalOrders > 0 ? Math.round(stats.totalRevenue / stats.totalOrders) : 0;

  return (
    <div className="space-y-6">
      {/* Executive Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-[#EDE3D8] dark:border-[#362B27]">
        <div>
          <h1 className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-[#3B2926] dark:text-[#FAF7F2]">
            Operations &amp; Performance
          </h1>
          <p className="text-xs text-[#242120]/65 dark:text-[#D6CCC2] mt-0.5">
            Live telemetry across Lumina Beauté orders, studio appointments, and inventory.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={fetchDashboardData}
            title="Refresh Data"
            className="p-2 rounded-xl bg-white dark:bg-[#1E1715] border border-[#EDE3D8] dark:border-[#362B27] text-[#3B2926] dark:text-[#FAF7F2] hover:bg-[#FAF7F2] dark:hover:bg-[#2B221F] text-xs font-medium transition cursor-pointer"
          >
            <FiRefreshCw className="text-sm" />
          </button>
          <Link
            to="/admin/products"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#3B2926] dark:bg-[#D9A6A0] hover:opacity-90 text-white dark:text-[#120E0D] font-semibold text-xs shadow-xs transition"
          >
            <FiPlus className="text-sm" />
            Add Product
          </Link>
          <Link
            to="/admin/studio"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-[#1E1715] border border-[#EDE3D8] dark:border-[#362B27] text-[#3B2926] dark:text-[#FAF7F2] hover:bg-[#FAF7F2] dark:hover:bg-[#2B221F] font-medium text-xs transition"
          >
            <FiCalendar className="text-sm text-[#D9A6A0]" />
            Studio Desk
          </Link>
          <Link
            to="/admin/chat"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-[#1E1715] border border-[#EDE3D8] dark:border-[#362B27] text-[#3B2926] dark:text-[#FAF7F2] hover:bg-[#FAF7F2] dark:hover:bg-[#2B221F] font-medium text-xs transition"
          >
            <FiMessageSquare className="text-sm text-[#D9A6A0]" />
            Concierge
          </Link>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
          <FiAlertCircle className="text-base shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 4 Primary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Revenue */}
        <div className="p-4 rounded-2xl bg-white dark:bg-[#1E1715] border border-[#EDE3D8] dark:border-[#362B27] shadow-xs">
          <div className="flex items-center justify-between text-[#242120]/60 dark:text-[#D6CCC2]">
            <span className="text-[11px] font-semibold uppercase tracking-wider">
              Gross Revenue
            </span>
            <div className="w-7 h-7 rounded-lg bg-[#FAF7F2] dark:bg-[#2B221F] flex items-center justify-center text-[#D9A6A0] text-sm">
              <FiTrendingUp />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold tracking-tight text-[#3B2926] dark:text-[#FAF7F2] tabular-nums">
              {formatCurrency(stats.totalRevenue)}
            </div>
            <div className="flex items-center gap-1.5 mt-1.5 text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
              <span className="inline-block px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/40">
                Avg {formatCurrency(avgOrderValue)}
              </span>
              <span className="text-[#242120]/55 dark:text-[#9E9188]">per order</span>
            </div>
          </div>
        </div>

        {/* Total Orders */}
        <div className="p-4 rounded-2xl bg-white dark:bg-[#1E1715] border border-[#EDE3D8] dark:border-[#362B27] shadow-xs">
          <div className="flex items-center justify-between text-[#242120]/60 dark:text-[#D6CCC2]">
            <span className="text-[11px] font-semibold uppercase tracking-wider">
              Orders Processed
            </span>
            <div className="w-7 h-7 rounded-lg bg-[#FAF7F2] dark:bg-[#2B221F] flex items-center justify-center text-[#D9A6A0] text-sm">
              <FiPackage />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold tracking-tight text-[#3B2926] dark:text-[#FAF7F2] tabular-nums">
              {stats.totalOrders}
            </div>
            <div className="flex items-center gap-1.5 mt-1.5 text-[11px] text-amber-600 dark:text-amber-400 font-medium">
              <FiClock className="text-xs" />
              <span>{stats.pendingOrders} awaiting fulfillment</span>
            </div>
          </div>
        </div>

        {/* Catalog Health */}
        <div className="p-4 rounded-2xl bg-white dark:bg-[#1E1715] border border-[#EDE3D8] dark:border-[#362B27] shadow-xs">
          <div className="flex items-center justify-between text-[#242120]/60 dark:text-[#D6CCC2]">
            <span className="text-[11px] font-semibold uppercase tracking-wider">
              Live Catalog
            </span>
            <div className="w-7 h-7 rounded-lg bg-[#FAF7F2] dark:bg-[#2B221F] flex items-center justify-center text-[#D9A6A0] text-sm">
              <FiShoppingBag />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold tracking-tight text-[#3B2926] dark:text-[#FAF7F2] tabular-nums">
              {stats.totalProducts}
            </div>
            <div className="flex items-center gap-1.5 mt-1.5 text-[11px]">
              {stats.lowStockCount > 0 ? (
                <span className="text-rose-600 dark:text-rose-400 font-medium flex items-center gap-1">
                  <FiAlertCircle className="text-xs" />
                  {stats.lowStockCount} items need restock
                </span>
              ) : (
                <span className="text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
                  <FiCheckCircle className="text-xs" />
                  Stock levels healthy
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Total Customers */}
        <div className="p-4 rounded-2xl bg-white dark:bg-[#1E1715] border border-[#EDE3D8] dark:border-[#362B27] shadow-xs">
          <div className="flex items-center justify-between text-[#242120]/60 dark:text-[#D6CCC2]">
            <span className="text-[11px] font-semibold uppercase tracking-wider">
              Client Accounts
            </span>
            <div className="w-7 h-7 rounded-lg bg-[#FAF7F2] dark:bg-[#2B221F] flex items-center justify-center text-[#D9A6A0] text-sm">
              <FiUsers />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold tracking-tight text-[#3B2926] dark:text-[#FAF7F2] tabular-nums">
              {stats.totalUsers}
            </div>
            <div className="flex items-center gap-1.5 mt-1.5 text-[11px] text-[#242120]/55 dark:text-[#9E9188] font-medium">
              <span>Verified buyers across India</span>
            </div>
          </div>
        </div>
      </div>

      {/* Studio & Returns Action Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Link
          to="/admin/studio"
          className="p-4 rounded-2xl bg-white dark:bg-[#1E1715] border border-[#EDE3D8] dark:border-[#362B27] hover:border-[#D9A6A0] transition flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-[#FAF7F2] dark:bg-[#2B221F] flex items-center justify-center text-[#D9A6A0]">
              <FiCalendar />
            </span>
            <div>
              <div className="text-xs font-bold text-[#3B2926] dark:text-[#FAF7F2]">
                Studio Appointments
              </div>
              <div className="text-[11px] text-[#242120]/60 dark:text-[#D6CCC2]">
                {stats.pendingAppointments || 0} pending • {stats.totalAppointments || 0} total
              </div>
            </div>
          </div>
          <FiArrowUpRight className="text-[#D9A6A0]" />
        </Link>

        <Link
          to="/admin/orders"
          className="p-4 rounded-2xl bg-white dark:bg-[#1E1715] border border-[#EDE3D8] dark:border-[#362B27] hover:border-[#D9A6A0] transition flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-[#FAF7F2] dark:bg-[#2B221F] flex items-center justify-center text-amber-600 dark:text-amber-400">
              <FiRotateCcw />
            </span>
            <div>
              <div className="text-xs font-bold text-[#3B2926] dark:text-[#FAF7F2]">
                Return Requests
              </div>
              <div className="text-[11px] text-[#242120]/60 dark:text-[#D6CCC2]">
                {stats.pendingReturns || 0} awaiting review
              </div>
            </div>
          </div>
          <FiArrowUpRight className="text-[#D9A6A0]" />
        </Link>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#1E1715] border border-[#EDE3D8] dark:border-[#362B27] sm:col-span-2 lg:col-span-1 flex flex-col justify-center gap-2">
          <div className="flex items-center justify-between text-xs font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
            <span>Fulfillment Throughput</span>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#FAF7F2] dark:bg-[#2B221F] text-[#3B2926] dark:text-[#D9A6A0]">
              {fulfillmentRate}% Fulfilled
            </span>
          </div>
          <div className="w-full bg-[#FAF7F2] dark:bg-[#120E0D] rounded-full h-2 overflow-hidden border border-[#EDE3D8] dark:border-[#362B27]">
            <div
              className="bg-[#D9A6A0] h-full rounded-full transition-all duration-500"
              style={{ width: `${fulfillmentRate}%` }}
            />
          </div>
        </div>
      </div>

      {/* Interactive Animated Visual Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <SalesAreaChart realOrders={stats.chartOrders?.length ? stats.chartOrders : stats.recentOrders} />
        </div>
        <div>
          <CategoryBreakdownChart categories={stats.categoryBreakdown} />
        </div>
      </div>

      {/* Grid: Recent Orders & Inventory Watchlist */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Orders Table (2 Columns) */}
        <div className="lg:col-span-2 rounded-2xl bg-white dark:bg-[#1E1715] border border-[#EDE3D8] dark:border-[#362B27] shadow-xs overflow-hidden flex flex-col">
          <div className="p-4 border-b border-[#EDE3D8] dark:border-[#362B27] flex items-center justify-between">
            <div>
              <h2 className="font-serif text-sm font-bold text-[#3B2926] dark:text-[#FAF7F2]">
                Recent Customer Orders
              </h2>
              <p className="text-[11px] text-[#242120]/60 dark:text-[#D6CCC2]">
                Incoming purchase requests and shipping milestones
              </p>
            </div>
            <Link
              to="/admin/orders"
              className="text-xs font-semibold text-[#3B2926] dark:text-[#D9A6A0] hover:underline flex items-center gap-1"
            >
              Full Register <FiArrowUpRight />
            </Link>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2]/70 dark:bg-[#120E0D]/40 text-[10px] font-bold uppercase tracking-wider text-[#242120]/60 dark:text-[#D6CCC2]">
                  <th className="py-2.5 px-4">Order ID</th>
                  <th className="py-2.5 px-4">Customer</th>
                  <th className="py-2.5 px-4">Items</th>
                  <th className="py-2.5 px-4 text-right">Total</th>
                  <th className="py-2.5 px-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDE3D8]/60 dark:divide-[#362B27]/60">
                {stats.recentOrders?.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-8 text-center text-[#242120]/50 dark:text-[#9E9188]">
                      No order transactions recorded yet.
                    </td>
                  </tr>
                ) : (
                  stats.recentOrders?.map((order) => {
                    const statusMeta = getStatusBadge(order.status);

                    return (
                      <tr
                        key={order._id}
                        className="hover:bg-[#FAF7F2]/60 dark:hover:bg-[#2B221F]/40 transition"
                      >
                        <td className="py-3 px-4 font-mono text-[11px] font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
                          {order.orderNumber || order._id.slice(-8)}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
                            {order.shippingAddress?.fullName || order.user?.name || "Customer"}
                          </div>
                          <div className="text-[10px] text-[#242120]/50 dark:text-[#9E9188]">
                            {order.shippingAddress?.city || "India"}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-[#242120]/70 dark:text-[#D6CCC2] text-[11px]">
                          {order.items?.length || 1} units
                        </td>
                        <td className="py-3 px-4 font-bold text-[#3B2926] dark:text-[#FAF7F2] text-right tabular-nums">
                          {formatCurrency(order.total)}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-[10px] font-semibold rounded-full border ${statusMeta.classes}`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${statusMeta.dot}`} />
                            {statusMeta.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Stock Watchlist (1 Column) */}
        <div className="rounded-2xl bg-white dark:bg-[#1E1715] border border-[#EDE3D8] dark:border-[#362B27] shadow-xs flex flex-col">
          <div className="p-4 border-b border-[#EDE3D8] dark:border-[#362B27] flex items-center justify-between">
            <div>
              <h2 className="font-serif text-sm font-bold text-[#3B2926] dark:text-[#FAF7F2] flex items-center gap-1.5">
                <FiAlertCircle className="text-amber-500 text-sm" />
                Inventory Watchlist
              </h2>
              <p className="text-[11px] text-[#242120]/60 dark:text-[#D6CCC2]">
                Products nearing exhaustion (&le; 5 units)
              </p>
            </div>
            <Link
              to="/admin/products"
              className="text-xs font-semibold text-[#3B2926] dark:text-[#D9A6A0] hover:underline"
            >
              Manage
            </Link>
          </div>

          <div className="p-4 space-y-3 flex-1 overflow-y-auto max-h-[360px]">
            {stats.lowStockProducts?.length === 0 ? (
              <div className="py-12 text-center text-[#242120]/50 dark:text-[#9E9188] space-y-1">
                <FiCheckCircle className="text-2xl text-emerald-500 mx-auto mb-2" />
                <p className="text-xs font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
                  Optimal Inventory Levels
                </p>
                <p className="text-[11px]">
                  All active cosmetics hold more than 5 units in reserve.
                </p>
              </div>
            ) : (
              stats.lowStockProducts?.map((item) => (
                <div
                  key={item._id}
                  className="flex items-center justify-between p-2.5 rounded-xl border border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2]/60 dark:bg-[#120E0D]/60 hover:border-[#D9A6A0] transition"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={
                        item.image?.startsWith("http")
                          ? item.image
                          : `http://localhost:5000${item.image || ""}`
                      }
                      alt={item.name}
                      onError={(e) => {
                        e.target.src =
                          "https://placehold.co/80x80/f1f5f9/475569?text=Cosmetic";
                      }}
                      className="w-9 h-9 rounded-lg object-cover bg-[#EDE3D8] dark:bg-[#2B221F] shrink-0 border border-[#EDE3D8] dark:border-[#362B27]"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#3B2926] dark:text-[#FAF7F2] truncate">
                        {item.name}
                      </p>
                      <p className="text-[10px] text-[#242120]/55 dark:text-[#9E9188] truncate">
                        {item.brand} • {item.category}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span
                      className={`inline-block px-2 py-0.5 text-[10px] font-bold rounded-md ${
                        item.stock === 0
                          ? "bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900"
                          : "bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900"
                      }`}
                    >
                      {item.stock === 0 ? "Depleted" : `${item.stock} in stock`}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
