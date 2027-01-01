import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/useAuth.js";
import { get } from "../../services/api";
import CustomerAccountNav from "../../components/common/CustomerAccountNav/CustomerAccountNav.jsx";

export default function OrdersPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    const fetchOrders = async () => {
      try {
        const response = await get("/orders/my-orders");
        setOrders(response?.data || []);
      } catch (err) {
        setError(err.message || "Unable to load your orders.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [isAuthenticated, navigate]);

  if (!isAuthenticated) return null;

  return (
    <main className="min-h-screen bg-[#FAF7F2] dark:bg-[#120E0D] text-[#242120] dark:text-[#FAF7F2] pt-8 pb-20 transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Customer Portal Sub-Navigation Tabs */}
        <CustomerAccountNav />

        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#EDE3D8] dark:border-[#362B27] mb-8">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#D9A6A0]">
              Acquisition History
            </span>
            <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#3B2926] dark:text-[#FAF7F2]">
              Your Vanity Orders
            </h1>
            <p className="mt-1 text-xs text-[#242120]/70 dark:text-[#D6CCC2] font-light">
              Track live shipments, review itemized receipts, and manage cosmetic delivery rituals.
            </p>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-[#3B2926] dark:bg-[#D9A6A0] text-[#FAF7F2] dark:text-[#120E0D] text-xs font-bold uppercase tracking-wider hover:opacity-90 transition shadow-xs"
          >
            Explore Formulations
          </Link>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-2xl border border-rose-200 dark:border-rose-900/50 bg-rose-50 dark:bg-rose-950/30 p-4 text-xs font-medium text-rose-800 dark:text-rose-200"
          >
            {error}
          </div>
        )}

        {loading ? (
          <div className="bg-white dark:bg-[#1E1715] border border-[#EDE3D8] dark:border-[#362B27] rounded-3xl p-16 text-center shadow-xs">
            <div className="w-8 h-8 border-2 border-[#3B2926] dark:border-[#D9A6A0] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-xs uppercase tracking-widest text-[#242120]/60 dark:text-[#D6CCC2] font-medium">
              Retrieving Order Records...
            </p>
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white dark:bg-[#1E1715] border border-[#EDE3D8] dark:border-[#362B27] rounded-3xl p-12 sm:p-20 text-center max-w-xl mx-auto shadow-xs">
            <div className="w-16 h-16 rounded-full bg-[#FAF7F2] dark:bg-[#2B221F] border border-[#EDE3D8] dark:border-[#362B27] mx-auto flex items-center justify-center text-[#D9A6A0] mb-5">
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#D9A6A0]">
              Acquisitions
            </span>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
              No Orders Found
            </h2>
            <p className="mt-2 text-xs text-[#242120]/70 dark:text-[#D6CCC2] max-w-sm mx-auto mb-8 font-light leading-relaxed">
              You haven&apos;t placed any orders yet. Begin your journey with our bespoke formulations.
            </p>
            <button
              type="button"
              onClick={() => navigate("/products")}
              className="inline-flex items-center justify-center px-8 py-3.5 rounded-full bg-[#3B2926] dark:bg-[#D9A6A0] text-[#FAF7F2] dark:text-[#120E0D] text-xs font-bold uppercase tracking-[0.2em] hover:opacity-90 transition shadow-md hover:shadow-lg"
            >
              Start Shopping
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const statusStyles = {
                pending: "bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800",
                confirmed: "bg-blue-50 dark:bg-blue-950/40 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-800",
                shipped: "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-800 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800",
                delivered: "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800",
                return_requested: "bg-purple-50 dark:bg-purple-950/40 text-purple-800 dark:text-purple-300 border-purple-200 dark:border-purple-800",
                returned: "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700",
                cancelled: "bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 border-rose-200 dark:border-rose-800",
              };

              return (
                <div
                  key={order._id}
                  className="bg-white dark:bg-[#1E1715] border border-[#EDE3D8] dark:border-[#362B27] rounded-2xl p-6 shadow-xs hover:border-[#3B2926]/40 dark:hover:border-[#D9A6A0]/50 transition"
                >
                  {/* Top Card Bar */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#EDE3D8] dark:border-[#362B27]">
                    <div>
                      <span className="text-[10px] uppercase font-bold tracking-wider text-[#242120]/50 dark:text-[#9E9188] block">
                        Order Reference
                      </span>
                      <strong className="font-mono text-sm text-[#3B2926] dark:text-[#FAF7F2]">
                        {order.orderNumber || order._id}
                      </strong>
                    </div>

                    <span
                      className={`inline-flex items-center self-start sm:self-auto px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${
                        statusStyles[order.status] || "bg-[#FAF7F2] dark:bg-[#2B221F] text-[#3B2926] dark:text-[#FAF7F2] border-[#EDE3D8] dark:border-[#362B27]"
                      }`}
                    >
                      {order.status.replace("_", " ")}
                    </span>
                  </div>

                  {/* Meta Details */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-5 text-xs">
                    <div>
                      <span className="text-[10px] uppercase font-bold tracking-wider text-[#242120]/50 dark:text-[#9E9188] block mb-0.5">
                        Order Date
                      </span>
                      <strong className="text-[#3B2926] dark:text-[#FAF7F2]">
                        {new Date(order.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </strong>
                    </div>

                    <div>
                      <span className="text-[10px] uppercase font-bold tracking-wider text-[#242120]/50 dark:text-[#9E9188] block mb-0.5">
                        Items Count
                      </span>
                      <strong className="text-[#3B2926] dark:text-[#FAF7F2]">
                        {order.items?.length || 0} {order.items?.length === 1 ? "Product" : "Products"}
                      </strong>
                    </div>

                    <div>
                      <span className="text-[10px] uppercase font-bold tracking-wider text-[#242120]/50 dark:text-[#9E9188] block mb-0.5">
                        Payment Mode
                      </span>
                      <strong className="text-[#3B2926] dark:text-[#FAF7F2] uppercase">
                        {order.paymentMethod || "COD"}
                      </strong>
                    </div>

                    <div>
                      <span className="text-[10px] uppercase font-bold tracking-wider text-[#242120]/50 dark:text-[#9E9188] block mb-0.5">
                        Total Amount
                      </span>
                      <strong className="font-serif text-base text-[#3B2926] dark:text-[#D9A6A0]">
                        ₹{Number(order.total || 0).toFixed(2)}
                      </strong>
                    </div>
                  </div>

                  {/* Action Link */}
                  <div className="pt-4 border-t border-[#EDE3D8] dark:border-[#362B27] flex justify-end">
                    <button
                      type="button"
                      onClick={() => navigate(`/orders/${order._id}`)}
                      className="px-5 py-2 rounded-full bg-[#3B2926] dark:bg-[#D9A6A0] text-[#FAF7F2] dark:text-[#120E0D] text-xs font-bold uppercase tracking-wider hover:opacity-90 transition shadow-2xs"
                    >
                      View Receipt & Tracking
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
