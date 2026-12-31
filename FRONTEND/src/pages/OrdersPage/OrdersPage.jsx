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
    <main className="min-h-screen bg-[#FAF7F2] text-[#242120] pt-28 pb-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Customer Portal Sub-Navigation Tabs */}
        <CustomerAccountNav />

        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#EDE3D8] mb-8">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#D9A6A0]">
              Acquisition History
            </span>
            <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#3B2926]">
              Your Vanity Orders
            </h1>
            <p className="mt-1 text-xs text-[#242120]/70 font-light">
              Track live shipments, review itemized receipts, and manage cosmetic delivery rituals.
            </p>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-[#3B2926] text-[#FAF7F2] text-xs font-bold uppercase tracking-wider hover:bg-[#242120] transition shadow-xs"
          >
            Explore Formulations
          </Link>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs font-medium text-rose-800"
          >
            {error}
          </div>
        )}

        {loading ? (
          <div className="bg-white border border-[#EDE3D8] rounded-3xl p-16 text-center shadow-xs">
            <div className="w-8 h-8 border-2 border-[#3B2926] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-xs uppercase tracking-widest text-[#242120]/60 font-medium">
              Retrieving Order Records...
            </p>
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white border border-[#EDE3D8] rounded-3xl p-16 sm:p-20 text-center max-w-xl mx-auto shadow-xs">
            <div className="w-16 h-16 rounded-full bg-[#FAF7F2] border border-[#EDE3D8] mx-auto flex items-center justify-center text-[#D9A6A0] mb-5">
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#D9A6A0]">
              Acquisitions
            </span>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-[#3B2926]">
              No Orders Found
            </h2>
            <p className="mt-2 text-xs text-[#242120]/70 max-w-sm mx-auto mb-8 font-light leading-relaxed">
              You haven&apos;t placed any orders yet. Begin your journey with our bespoke formulations.
            </p>
            <button
              type="button"
              onClick={() => navigate("/products")}
              className="inline-flex items-center justify-center px-8 py-3.5 rounded-full bg-[#3B2926] text-[#FAF7F2] text-xs font-bold uppercase tracking-[0.2em] hover:bg-[#242120] transition shadow-md hover:shadow-lg"
            >
              Start Shopping
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const statusStyles = {
                pending: "bg-amber-50 text-amber-800 border-amber-200",
                confirmed: "bg-blue-50 text-blue-800 border-blue-200",
                shipped: "bg-indigo-50 text-indigo-800 border-indigo-200",
                delivered: "bg-emerald-50 text-emerald-800 border-emerald-200",
                cancelled: "bg-rose-50 text-rose-800 border-rose-200",
              };

              return (
                <div
                  key={order._id}
                  className="bg-white border border-[#EDE3D8] rounded-2xl p-6 shadow-xs hover:border-[#3B2926]/40 transition"
                >
                  {/* Top Card Bar */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#EDE3D8]">
                    <div>
                      <span className="text-[10px] uppercase font-bold tracking-wider text-[#242120]/50 block">
                        Order Reference
                      </span>
                      <strong className="font-mono text-sm text-[#3B2926]">
                        {order.orderNumber || order._id}
                      </strong>
                    </div>

                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${
                        statusStyles[order.status] || "bg-[#FAF7F2] text-[#3B2926] border-[#EDE3D8]"
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>

                  {/* Meta Details */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-5 text-xs">
                    <div>
                      <span className="text-[10px] uppercase font-bold tracking-wider text-[#242120]/50 block mb-0.5">
                        Order Date
                      </span>
                      <strong className="text-[#3B2926]">
                        {new Date(order.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </strong>
                    </div>

                    <div>
                      <span className="text-[10px] uppercase font-bold tracking-wider text-[#242120]/50 block mb-0.5">
                        Items Count
                      </span>
                      <strong className="text-[#3B2926]">
                        {order.items?.length || 0} {order.items?.length === 1 ? "Product" : "Products"}
                      </strong>
                    </div>

                    <div>
                      <span className="text-[10px] uppercase font-bold tracking-wider text-[#242120]/50 block mb-0.5">
                        Payment Mode
                      </span>
                      <strong className="text-[#3B2926] uppercase">
                        {order.paymentMethod || "COD"}
                      </strong>
                    </div>

                    <div>
                      <span className="text-[10px] uppercase font-bold tracking-wider text-[#242120]/50 block mb-0.5">
                        Total Amount
                      </span>
                      <strong className="font-serif text-base text-[#3B2926]">
                        ₹{Number(order.total || 0).toFixed(2)}
                      </strong>
                    </div>
                  </div>

                  {/* Action Link */}
                  <div className="pt-4 border-t border-[#EDE3D8] flex justify-end">
                    <button
                      type="button"
                      onClick={() => navigate(`/orders/${order._id}`)}
                      className="px-5 py-2 rounded-full bg-[#3B2926] text-[#FAF7F2] text-xs font-bold uppercase tracking-wider hover:bg-[#242120] transition shadow-2xs"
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
