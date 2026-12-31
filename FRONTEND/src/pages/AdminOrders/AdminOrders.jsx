import { useState, useEffect, useMemo } from "react";
import {
  FiPackage,
  FiSearch,
  FiCheckCircle,
  FiMapPin,
  FiPhone,
  FiClock,
  FiCheck,
  FiX,
  FiChevronDown,
} from "react-icons/fi";
import { get, patch } from "../../services/api";

const STATUS_TABS = [
  "all",
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "return_requested",
  "returned",
  "cancelled",
];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");
  const [search, setSearch] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [toastMessage, setToastMessage] = useState("");

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await get("/orders/admin/all");
      setOrders(res?.data || []);
    } catch (err) {
      console.error("Failed to load orders", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    const previousOrders = [...orders];

    // Optimistic UI update: Immediate local update
    setOrders((prev) =>
      prev.map((ord) =>
        ord._id === orderId ? { ...ord, status: newStatus } : ord
      )
    );
    showToast(`Order status updated to "${newStatus}".`);

    try {
      setUpdatingId(orderId);
      await patch(`/orders/admin/${orderId}/status`, { status: newStatus });
    } catch (err) {
      // Rollback on network error
      setOrders(previousOrders);
      alert(err.message || "Failed to update order status. Restored.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleReviewReturn = async (orderId, approved) => {
    try {
      setUpdatingId(orderId);
      await patch(`/orders/admin/${orderId}/return-review`, {
        approved,
        rejectionReason: approved ? "" : "Return conditions not met / inspection rejected",
      });
      showToast(approved ? "Return approved and refund issued!" : "Return request rejected.");
      await fetchOrders();
    } catch (err) {
      alert(err.message || "Failed to process return review: " + err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 4000);
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchTab = activeTab === "all" || order.status === activeTab;
      const q = search.toLowerCase();
      const matchSearch =
        !search ||
        (order.orderNumber || "").toLowerCase().includes(q) ||
        (order.shippingAddress?.fullName || "").toLowerCase().includes(q) ||
        (order.shippingAddress?.phone || "").toLowerCase().includes(q) ||
        (order.shippingAddress?.city || "").toLowerCase().includes(q);

      return matchTab && matchSearch;
    });
  }, [orders, activeTab, search]);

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
      case "return_requested":
        return {
          label: "Return Requested",
          classes:
            "bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800",
          dot: "bg-amber-500 animate-pulse",
        };
      case "returned":
        return {
          label: "Returned & Refunded",
          classes:
            "bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/40 dark:text-teal-300 dark:border-teal-800",
          dot: "bg-teal-500",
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

  return (
    <div className="space-y-6">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 flex items-center gap-2 px-4 py-2.5 bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-medium text-xs rounded-lg shadow-lg">
          <FiCheck className="text-emerald-500 text-base" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Order Fulfillment Center
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Process consignments, update dispatch checkpoints, and inspect package contents.
          </p>
        </div>
      </div>

      {/* Filters & Status Tabs */}
      <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
        <div className="relative">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Order reference, customer name, phone, city..."
            className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg pl-9 pr-8 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden focus:border-rose-500 transition"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-xs"
            >
              <FiX />
            </button>
          )}
        </div>

        {/* Tab Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {STATUS_TABS.map((tab) => {
            const count =
              tab === "all"
                ? orders.length
                : orders.filter((o) => o.status === tab).length;

            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize whitespace-nowrap transition-all flex items-center gap-1.5 ${
                  activeTab === tab
                    ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                <span>{tab}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                    activeTab === tab
                      ? "bg-white/20 text-white dark:bg-black/20 dark:text-black"
                      : "bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Orders List */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-16 text-slate-400">
          <div className="w-6 h-6 border-2 border-slate-300 dark:border-slate-700 border-t-rose-600 rounded-full animate-spin mb-3" />
          <p className="text-xs">Loading fulfillment register...</p>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="p-12 text-center rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs text-slate-500 dark:text-slate-400">
          <FiPackage className="text-3xl mx-auto mb-2 text-slate-400" />
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            No orders found
          </p>
          <p className="text-xs mt-0.5">
            No customer consignments match the active status or search filters.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const isUpdating = updatingId === order._id;
            const statusMeta = getStatusBadge(order.status);

            return (
              <div
                key={order._id}
                className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden"
              >
                {/* Header Row */}
                <div className="p-4 bg-slate-50/70 dark:bg-slate-800/40 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-slate-900 dark:text-white">
                      {order.orderNumber || order._id}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-[10px] font-semibold rounded-full border ${statusMeta.classes}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${statusMeta.dot}`} />
                      {statusMeta.label}
                    </span>
                    <span className="text-slate-400 text-[11px] hidden md:inline">
                      {new Date(order.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>

                  {/* Status Dropdown */}
                  <div className="flex items-center gap-2">
                    <label className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                      Status:
                    </label>
                    <select
                      value={order.status}
                      disabled={isUpdating}
                      onChange={(e) =>
                        handleStatusChange(order._id, e.target.value)
                      }
                      className="bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-md px-2.5 py-1 text-xs font-semibold text-slate-800 dark:text-slate-200 capitalize focus:outline-hidden focus:border-rose-500 cursor-pointer disabled:opacity-50"
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="shipped">In Transit (Shipped)</option>
                      <option value="delivered">Delivered</option>
                      <option value="return_requested">Return Requested</option>
                      <option value="returned">Returned & Refunded</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>

                {/* Return Request Review Banner */}
                {order.status === "return_requested" && (
                  <div className="bg-amber-50 dark:bg-amber-950/30 border-b border-amber-200 dark:border-amber-900/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div>
                      <div className="font-bold text-amber-900 dark:text-amber-200 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping"></span>
                        Customer Requested Return & Refund
                      </div>
                      <div className="text-amber-700 dark:text-amber-300 mt-0.5">
                        Reason: <strong>{order.returnRequest?.reason || "Not specified"}</strong>
                        {order.returnRequest?.comments && ` — "${order.returnRequest.comments}"`}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={isUpdating}
                        onClick={() => handleReviewReturn(order._id, true)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition text-xs shadow-xs"
                      >
                        Approve & Process Refund
                      </button>
                      <button
                        type="button"
                        disabled={isUpdating}
                        onClick={() => handleReviewReturn(order._id, false)}
                        className="px-3 py-1.5 rounded-lg border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 font-semibold transition text-xs"
                      >
                        Reject Return
                      </button>
                    </div>
                  </div>
                )}

                {/* Body Content */}
                <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
                  {/* Customer Information */}
                  <div className="space-y-1.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                      Shipping Consignee
                    </p>
                    <p className="font-bold text-slate-900 dark:text-white">
                      {order.shippingAddress?.fullName || order.user?.name || "Customer"}
                    </p>
                    <p className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                      <FiPhone className="text-slate-400 shrink-0" />
                      {order.shippingAddress?.phone || "No telephone provided"}
                    </p>
                    <p className="flex items-start gap-1.5 text-slate-600 dark:text-slate-400 leading-relaxed">
                      <FiMapPin className="text-slate-400 shrink-0 mt-0.5" />
                      <span>
                        {order.shippingAddress?.street}, {order.shippingAddress?.city},{" "}
                        {order.shippingAddress?.state} - {order.shippingAddress?.postalCode}
                      </span>
                    </p>
                  </div>

                  {/* Package Items */}
                  <div className="space-y-2">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Contents ({order.items?.length || 0} Line Items)
                    </p>
                    <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                      {order.items?.map((item, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-2.5 p-2 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800"
                        >
                          <img
                            src={
                              item.image?.startsWith("http")
                                ? item.image
                                : `http://localhost:5000${item.image || ""}`
                            }
                            alt={item.name}
                            onError={(e) => {
                              e.target.src =
                                "https://placehold.co/60x60/f1f5f9/475569?text=Item";
                            }}
                            className="w-8 h-8 rounded-md object-cover bg-slate-200 dark:bg-slate-700 shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                              {item.name}
                            </p>
                            <p className="text-slate-400 text-[10px]">
                              Qty: {item.quantity} × ₹{item.price}
                            </p>
                          </div>
                          <div className="font-bold text-slate-900 dark:text-white tabular-nums">
                            ₹{item.itemTotal || item.price * item.quantity}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Financial Settlement */}
                  <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 flex flex-col justify-between">
                    <div className="space-y-1 text-slate-600 dark:text-slate-400">
                      <div className="flex justify-between">
                        <span>Subtotal:</span>
                        <span className="tabular-nums">
                          {formatCurrency(order.subtotal || order.total)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Delivery Fee:</span>
                        <span>
                          {order.deliveryFee ? formatCurrency(order.deliveryFee) : "Complimentary"}
                        </span>
                      </div>
                      {order.discount > 0 && (
                        <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-semibold">
                          <span>Promo Discount:</span>
                          <span>- {formatCurrency(order.discount)}</span>
                        </div>
                      )}
                      <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex justify-between font-bold text-sm text-slate-900 dark:text-white">
                        <span>Settlement Total:</span>
                        <span className="text-rose-600 dark:text-rose-400 tabular-nums">
                          {formatCurrency(order.total)}
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between text-[11px]">
                      <span className="text-slate-500 dark:text-slate-400">Settlement Method:</span>
                      <span className="font-bold uppercase text-slate-800 dark:text-slate-200">
                        {order.paymentMethod || "COD"} •{" "}
                        <span
                          className={
                            order.paymentStatus === "paid"
                              ? "text-emerald-600 dark:text-emerald-400"
                              : "text-amber-600 dark:text-amber-400"
                          }
                        >
                          {order.paymentStatus || "Pending"}
                        </span>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
