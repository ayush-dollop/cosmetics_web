import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FiPackage,
  FiHeart,
  FiShoppingBag,
  FiLock,
  FiMapPin,
  FiZap,
  FiPhone,
  FiCalendar,
} from "react-icons/fi";
import { get, getAssetUrl } from "../../services/api.js";
import { useAuth } from "../../context/useAuth.js";
import CustomerAccountNav from "../../components/common/CustomerAccountNav/CustomerAccountNav.jsx";

const CustomerDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    Promise.allSettled([get("/orders/my-orders"), get("/appointments/my")])
      .then(([ordersRes, apptRes]) => {
        if (!active) return;
        if (ordersRes.status === "fulfilled") {
          setOrders(ordersRes.value?.data || []);
        } else {
          setError(ordersRes.reason?.message || "Unable to load your orders.");
        }
        if (apptRes.status === "fulfilled") {
          setAppointments(apptRes.value?.data || []);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const recentOrders = orders.slice(0, 3);
  const upcomingAppointments = appointments
    .filter((a) => !["cancelled", "completed", "no_show"].includes(a.status))
    .slice(0, 3);
  const shipping = user?.shippingAddress;
  const avatarUrl = user?.avatar ? getAssetUrl(user.avatar) : "";

  return (
    <main className="min-h-[80vh] pt-8 pb-20 px-4 sm:px-6 lg:px-8 bg-[#FAF7F2] dark:bg-[#120E0D] text-[#242120] dark:text-[#FAF7F2] transition-colors">
      <div className="max-w-6xl mx-auto space-y-6">
        <CustomerAccountNav />

        {/* Welcome Header */}
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-5 p-6 sm:p-8 border border-[#EDE3D8] dark:border-[#362B27] rounded-3xl bg-white dark:bg-[#1E1715] shadow-xs">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-14 h-14 rounded-2xl overflow-hidden bg-gradient-to-br from-[#3B2926] to-[#D9A6A0] text-[#FAF7F2] grid place-items-center text-xl font-serif font-bold shadow-md shrink-0">
              {avatarUrl ? (
                <img src={avatarUrl} alt={user?.name || "Profile"} className="w-full h-full object-cover" />
              ) : (
                user?.name?.charAt(0)?.toUpperCase() || "U"
              )}
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#D9A6A0] mb-0.5">
                Verified Customer Sanctuary
              </p>
              <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#3B2926] dark:text-[#FAF7F2] m-0 truncate">
                Welcome back, {user?.name || "there"}
              </h1>
              <p className="m-0 mt-1 text-xs text-[#242120]/65 dark:text-[#D6CCC2] truncate">
                {user?.email} {user?.phone ? `• ${user.phone}` : ""}
              </p>
            </div>
          </div>
          <div className="flex gap-2.5 flex-wrap w-full sm:w-auto">
            <Link
              to="/products"
              className="flex-1 sm:flex-none inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-[#3B2926] dark:bg-[#D9A6A0] text-[#FAF7F2] dark:text-[#120E0D] text-xs font-bold uppercase tracking-wider hover:opacity-90 transition shadow-xs"
            >
              Shop New Arrivals
            </Link>
            <Link
              to="/profile"
              className="flex-1 sm:flex-none inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-[#FAF7F2] dark:bg-[#120E0D] text-[#3B2926] dark:text-[#FAF7F2] border border-[#EDE3D8] dark:border-[#362B27] text-xs font-bold uppercase tracking-wider hover:border-[#D9A6A0] transition"
            >
              Edit Profile
            </Link>
          </div>
        </header>

        {error && (
          <div className="p-4 border border-rose-200 dark:border-rose-900/50 rounded-2xl bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-200 text-xs">
            {error}
          </div>
        )}

        {/* 3 Metric Cards */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          <div className="p-5 sm:p-6 border border-[#EDE3D8] dark:border-[#362B27] rounded-2xl bg-white dark:bg-[#1E1715] shadow-xs flex flex-col gap-1.5">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D9A6A0]">
              Total Orders
            </span>
            <strong className="font-serif text-3xl text-[#3B2926] dark:text-[#FAF7F2]">
              {loading ? "..." : orders.length}
            </strong>
            <span className="text-xs text-[#242120]/65 dark:text-[#D6CCC2]">
              Lifetime purchases made
            </span>
          </div>

          <div className="p-5 sm:p-6 border border-[#EDE3D8] dark:border-[#362B27] rounded-2xl bg-white dark:bg-[#1E1715] shadow-xs flex flex-col gap-1.5">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D9A6A0]">
              Latest Order Status
            </span>
            <strong className="font-serif text-2xl capitalize text-emerald-600 dark:text-emerald-400">
              {loading ? "..." : recentOrders[0]?.status?.replace("_", " ") || "No orders yet"}
            </strong>
            <span className="text-xs text-[#242120]/65 dark:text-[#D6CCC2] truncate">
              {recentOrders[0]
                ? `Ref: ${recentOrders[0].orderNumber || recentOrders[0]._id}`
                : "Ready to place your first order"}
            </span>
          </div>

          <div className="p-5 sm:p-6 border border-[#EDE3D8] dark:border-[#362B27] rounded-2xl bg-white dark:bg-[#1E1715] shadow-xs flex flex-col gap-1.5">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D9A6A0]">
              Saved Address
            </span>
            <strong className="font-serif text-lg text-[#3B2926] dark:text-[#FAF7F2] truncate">
              {shipping ? `${shipping.city}, ${shipping.state}` : "No address saved"}
            </strong>
            <span className="text-xs text-[#242120]/65 dark:text-[#D6CCC2]">
              {shipping ? `PIN: ${shipping.postalCode}` : "Saved automatically at checkout"}
            </span>
          </div>
        </section>

        {/* 2-Column Section: Saved Address & Quick Shortcuts */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Saved Delivery Address Card */}
          <div className="p-6 border border-[#EDE3D8] dark:border-[#362B27] rounded-2xl bg-white dark:bg-[#1E1715] shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-[#FAF7F2] dark:bg-[#2B221F] border border-[#EDE3D8] dark:border-[#362B27] flex items-center justify-center text-[#D9A6A0]">
                  <FiMapPin className="text-sm" />
                </span>
                <h3 className="m-0 font-serif text-lg font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
                  Default Delivery Address
                </h3>
              </div>
              <Link
                to="/profile"
                className="text-xs font-bold uppercase tracking-wider text-[#D9A6A0] hover:underline"
              >
                {shipping ? "Update" : "Add"}
              </Link>
            </div>

            {shipping ? (
              <div className="bg-[#FAF7F2] dark:bg-[#120E0D] border border-[#EDE3D8] dark:border-[#362B27] rounded-xl p-4 text-xs leading-relaxed text-[#242120]/75 dark:text-[#D6CCC2]">
                <strong className="block text-[#3B2926] dark:text-[#FAF7F2] text-sm mb-0.5">
                  {shipping.fullName}
                </strong>
                <div>{shipping.street}</div>
                <div>{shipping.city}, {shipping.state} - {shipping.postalCode}</div>
                <div className="mt-2 inline-flex items-center gap-1.5 font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
                  <FiPhone className="text-[#D9A6A0]" />
                  <span>{shipping.phone}</span>
                </div>
              </div>
            ) : (
              <div className="bg-[#FAF7F2] dark:bg-[#120E0D] border border-dashed border-[#EDE3D8] dark:border-[#362B27] rounded-xl p-6 text-center text-xs text-[#242120]/70 dark:text-[#D6CCC2]">
                <p className="m-0 mb-2">No default shipping address saved yet.</p>
                <Link
                  to="/products"
                  className="font-bold text-[#3B2926] dark:text-[#D9A6A0] underline"
                >
                  Shop now and save address during checkout →
                </Link>
              </div>
            )}
          </div>

          {/* Quick Shortcuts */}
          <div className="p-6 border border-[#EDE3D8] dark:border-[#362B27] rounded-2xl bg-white dark:bg-[#1E1715] shadow-xs">
            <div className="flex items-center gap-2.5 mb-4">
              <span className="w-8 h-8 rounded-lg bg-[#FAF7F2] dark:bg-[#2B221F] border border-[#EDE3D8] dark:border-[#362B27] flex items-center justify-center text-[#D9A6A0]">
                <FiZap className="text-sm" />
              </span>
              <h3 className="m-0 font-serif text-lg font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
                Quick Shortcuts
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Link
                to="/orders"
                className="p-3.5 border border-[#EDE3D8] dark:border-[#362B27] rounded-xl bg-[#FAF7F2] dark:bg-[#120E0D] flex items-center gap-3 transition hover:border-[#D9A6A0]"
              >
                <span className="w-9 h-9 rounded-lg bg-white dark:bg-[#1E1715] border border-[#EDE3D8] dark:border-[#362B27] flex items-center justify-center text-[#3B2926] dark:text-[#D9A6A0] shrink-0">
                  <FiPackage className="text-base" />
                </span>
                <div className="min-w-0">
                  <strong className="block text-xs text-[#3B2926] dark:text-[#FAF7F2]">
                    All Orders
                  </strong>
                  <span className="text-[11px] text-[#242120]/60 dark:text-[#9E9188]">Track &amp; invoices</span>
                </div>
              </Link>

              <Link
                to="/wishlist"
                className="p-3.5 border border-[#EDE3D8] dark:border-[#362B27] rounded-xl bg-[#FAF7F2] dark:bg-[#120E0D] flex items-center gap-3 transition hover:border-[#D9A6A0]"
              >
                <span className="w-9 h-9 rounded-lg bg-white dark:bg-[#1E1715] border border-[#EDE3D8] dark:border-[#362B27] flex items-center justify-center text-[#3B2926] dark:text-[#D9A6A0] shrink-0">
                  <FiHeart className="text-base" />
                </span>
                <div className="min-w-0">
                  <strong className="block text-xs text-[#3B2926] dark:text-[#FAF7F2]">
                    Wishlist
                  </strong>
                  <span className="text-[11px] text-[#242120]/60 dark:text-[#9E9188]">Saved favorites</span>
                </div>
              </Link>

              <Link
                to="/cart"
                className="p-3.5 border border-[#EDE3D8] dark:border-[#362B27] rounded-xl bg-[#FAF7F2] dark:bg-[#120E0D] flex items-center gap-3 transition hover:border-[#D9A6A0]"
              >
                <span className="w-9 h-9 rounded-lg bg-white dark:bg-[#1E1715] border border-[#EDE3D8] dark:border-[#362B27] flex items-center justify-center text-[#3B2926] dark:text-[#D9A6A0] shrink-0">
                  <FiShoppingBag className="text-base" />
                </span>
                <div className="min-w-0">
                  <strong className="block text-xs text-[#3B2926] dark:text-[#FAF7F2]">
                    Shopping Bag
                  </strong>
                  <span className="text-[11px] text-[#242120]/60 dark:text-[#9E9188]">Checkout items</span>
                </div>
              </Link>

              <Link
                to="/profile"
                className="p-3.5 border border-[#EDE3D8] dark:border-[#362B27] rounded-xl bg-[#FAF7F2] dark:bg-[#120E0D] flex items-center gap-3 transition hover:border-[#D9A6A0]"
              >
                <span className="w-9 h-9 rounded-lg bg-white dark:bg-[#1E1715] border border-[#EDE3D8] dark:border-[#362B27] flex items-center justify-center text-[#3B2926] dark:text-[#D9A6A0] shrink-0">
                  <FiLock className="text-base" />
                </span>
                <div className="min-w-0">
                  <strong className="block text-xs text-[#3B2926] dark:text-[#FAF7F2]">
                    Security
                  </strong>
                  <span className="text-[11px] text-[#242120]/60 dark:text-[#9E9188]">Password &amp; avatar</span>
                </div>
              </Link>
            </div>
          </div>
        </section>

        {/* Upcoming Studio Appointments */}
        <section className="p-6 sm:p-7 border border-[#EDE3D8] dark:border-[#362B27] rounded-3xl bg-white dark:bg-[#1E1715] shadow-xs">
          <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
            <div>
              <p className="m-0 mb-0.5 text-[#D9A6A0] text-[10px] font-bold tracking-[0.24em] uppercase">
                Studio Atelier
              </p>
              <h2 className="m-0 font-serif text-xl sm:text-2xl font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
                Upcoming Studio Appointments
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <Link
                to="/book"
                className="px-4 py-1.5 rounded-full bg-[#3B2926] dark:bg-[#D9A6A0] text-[#FAF7F2] dark:text-[#120E0D] text-[11px] font-bold uppercase tracking-wider hover:opacity-90"
              >
                Book Session
              </Link>
              <Link
                to="/appointments"
                className="text-xs font-bold uppercase tracking-wider text-[#D9A6A0] hover:underline"
              >
                All bookings →
              </Link>
            </div>
          </div>

          {loading ? (
            <p className="py-6 text-center text-xs text-[#242120]/60 dark:text-[#D6CCC2]">
              Loading your studio bookings...
            </p>
          ) : upcomingAppointments.length === 0 ? (
            <div className="py-8 px-5 text-center border border-dashed border-[#EDE3D8] dark:border-[#362B27] rounded-2xl bg-[#FAF7F2] dark:bg-[#120E0D]">
              <FiCalendar className="mx-auto text-2xl text-[#D9A6A0] mb-2" />
              <h3 className="m-0 mb-1 font-serif text-base text-[#3B2926] dark:text-[#FAF7F2]">
                No upcoming studio sessions
              </h3>
              <p className="m-0 mb-4 text-xs text-[#242120]/70 dark:text-[#D6CCC2]">
                Reserve a bridal, editorial, or skin-prep consultation with our artists.
              </p>
              <Link
                to="/book"
                className="inline-flex items-center justify-center px-5 py-2 rounded-full border border-[#3B2926] dark:border-[#D9A6A0] text-[#3B2926] dark:text-[#D9A6A0] text-xs font-bold uppercase tracking-wider hover:bg-[#3B2926] hover:text-white dark:hover:bg-[#D9A6A0] dark:hover:text-[#120E0D] transition"
              >
                Explore Services &amp; Book
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {upcomingAppointments.map((appt) => (
                <div
                  key={appt._id}
                  onClick={() => navigate("/appointments")}
                  className="p-4 rounded-2xl border border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2] dark:bg-[#120E0D] hover:border-[#D9A6A0] transition cursor-pointer flex flex-col justify-between gap-2"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="font-mono text-[10px] font-bold text-[#D9A6A0]">
                        {appt.bookingRef}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-white dark:bg-[#1E1715] border border-[#EDE3D8] dark:border-[#362B27] text-[#3B2926] dark:text-[#FAF7F2]">
                        {appt.status}
                      </span>
                    </div>
                    <h4 className="font-serif text-base font-semibold text-[#3B2926] dark:text-[#FAF7F2] truncate">
                      {appt.serviceSnapshot?.name || appt.service?.name || "Makeup Session"}
                    </h4>
                    <p className="text-xs text-[#242120]/70 dark:text-[#D6CCC2] truncate mt-0.5">
                      Artist: {appt.artist?.name || "Studio Artist"}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-[#EDE3D8] dark:border-[#362B27] flex items-center justify-between text-[11px] font-semibold text-[#3B2926] dark:text-[#D9A6A0]">
                    <span>{appt.appointmentDate}</span>
                    <span>{appt.timeSlot}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recent Orders List */}
        <section className="p-6 sm:p-7 border border-[#EDE3D8] dark:border-[#362B27] rounded-3xl bg-white dark:bg-[#1E1715] shadow-xs">
          <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
            <div>
              <p className="m-0 mb-0.5 text-[#D9A6A0] text-[10px] font-bold tracking-[0.24em] uppercase">
                Order History
              </p>
              <h2 className="m-0 font-serif text-xl sm:text-2xl font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
                Recent Orders
              </h2>
            </div>
            <Link
              to="/orders"
              className="text-xs font-bold uppercase tracking-wider text-[#D9A6A0] hover:underline"
            >
              View all orders →
            </Link>
          </div>

          {loading ? (
            <p className="py-8 text-center text-xs text-[#242120]/60 dark:text-[#D6CCC2]">
              Loading your recent orders...
            </p>
          ) : recentOrders.length === 0 ? (
            <div className="py-10 px-5 text-center border border-dashed border-[#EDE3D8] dark:border-[#362B27] rounded-2xl bg-[#FAF7F2] dark:bg-[#120E0D]">
              <h3 className="m-0 mb-1.5 font-serif text-lg text-[#3B2926] dark:text-[#FAF7F2]">
                Your beauty journey starts here
              </h3>
              <p className="m-0 mb-5 text-xs text-[#242120]/70 dark:text-[#D6CCC2]">
                You haven&apos;t placed any cosmetics orders yet.
              </p>
              <Link
                to="/products"
                className="inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-[#3B2926] dark:bg-[#D9A6A0] text-[#FAF7F2] dark:text-[#120E0D] text-xs font-bold uppercase tracking-wider hover:opacity-90"
              >
                Browse Cosmetics
              </Link>
            </div>
          ) : (
            <div className="grid gap-3">
              {recentOrders.map((order) => (
                <div
                  key={order._id}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_0.9fr_auto_auto] items-center gap-4 p-4 border border-[#EDE3D8] dark:border-[#362B27] rounded-2xl bg-[#FAF7F2] dark:bg-[#120E0D] transition hover:border-[#D9A6A0]"
                >
                  <div className="min-w-0">
                    <span className="block text-[10px] font-bold uppercase text-[#242120]/50 dark:text-[#9E9188] tracking-wider">
                      Order ID
                    </span>
                    <strong className="text-xs font-mono text-[#3B2926] dark:text-[#FAF7F2] truncate block">
                      {order.orderNumber || order._id}
                    </strong>
                  </div>

                  <div>
                    <span className="block text-[10px] font-bold uppercase text-[#242120]/50 dark:text-[#9E9188] tracking-wider">
                      Placed on
                    </span>
                    <span className="text-xs text-[#242120] dark:text-[#D6CCC2]">
                      {new Date(order.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>

                  <div>
                    <span className="block text-[10px] font-bold uppercase text-[#242120]/50 dark:text-[#9E9188] tracking-wider">
                      Amount
                    </span>
                    <strong className="font-serif text-sm text-[#3B2926] dark:text-[#D9A6A0]">
                      ₹{Number(order.total || 0).toFixed(2)}
                    </strong>
                  </div>

                  <div>
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold capitalize ${
                        order.status === "delivered"
                          ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300"
                          : order.status === "cancelled"
                            ? "bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300"
                            : "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300"
                      }`}
                    >
                      ● {order.status.replace("_", " ")}
                    </span>
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={() => navigate(`/orders/${order._id}`)}
                      className="w-full sm:w-auto border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] text-[#3B2926] dark:text-[#FAF7F2] rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider cursor-pointer transition hover:border-[#D9A6A0]"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
};

export default CustomerDashboard;
