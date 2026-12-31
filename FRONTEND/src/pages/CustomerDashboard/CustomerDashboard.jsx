import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { get } from "../../services/api.js";
import { useAuth } from "../../context/useAuth.js";
import CustomerAccountNav from "../../components/common/CustomerAccountNav/CustomerAccountNav.jsx";

const CustomerDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    get("/orders/my-orders")
      .then((response) => {
        if (active) setOrders(response?.data || []);
      })
      .catch((fetchError) => {
        if (active) setError(fetchError.message || "Unable to load your orders.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const recentOrders = orders.slice(0, 3);
  const shipping = user?.shippingAddress;

  return (
    <main className="customer-dashboard min-h-[80vh] pt-28 pb-16 px-4 sm:px-6 lg:px-8 bg-[#FAF7F2] text-[#242120]">
      <div className="max-w-6xl mx-auto">
        {/* Customer Portal Sub-Navigation Tabs */}
        <CustomerAccountNav />

        {/* Welcome Header */}
        <header className="customer-dashboard__header [display:flex] [justify-content:space-between] [align-items:center] [gap:20px] [padding:30px] [border:1px_solid_#EDE3D8] [border-radius:24px] [background:#fff] [box-shadow:0_4px_20px_rgba(59,_41,_38,_0.04)] mb-8 [@media(max-width:640px)]:[flex-direction:column] [@media(max-width:640px)]:[align-items:flex-start]">
          <div className="[display:flex] [align-items:center] [gap:16px]">
            <div className="[width:56px] [height:56px] [border-radius:50%] [background:#3B2926] [color:#FAF7F2] [display:grid] [place-items:center] [font-size:20px] [font-weight:700] [box-shadow:0_4px_16px_rgba(59,_41,_38,_0.2)]">
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#D9A6A0] mb-0.5">
                Verified Customer Sanctuary
              </p>
              <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#3B2926] m-0">
                Welcome back, {user?.name || "there"}
              </h1>
              <p className="m-0 mt-1 text-xs text-[#242120]/60">
                {user?.email} {user?.phone ? `• ${user.phone}` : ""}
              </p>
            </div>
          </div>
          <div className="[display:flex] [gap:10px] [flex-wrap:wrap]">
            <Link
              to="/products"
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-[#3B2926] text-[#FAF7F2] text-xs font-bold uppercase tracking-wider hover:bg-[#242120] transition shadow-xs"
            >
              Shop New Arrivals
            </Link>
            <Link
              to="/profile"
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-white text-[#3B2926] border border-[#EDE3D8] text-xs font-bold uppercase tracking-wider hover:bg-[#FAF7F2] transition"
            >
              Edit Profile
            </Link>
          </div>
        </header>

        {error && (
          <div className="[padding:14px_18px] [border:1px_solid_#fecaca] [border-radius:12px] [background:#fef2f2] [color:#b91c1c] [font-size:14px]">
            {error}
          </div>
        )}

        {/* 3 Metric Cards */}
        <section className="dashboard-metrics [display:grid] [grid-template-columns:repeat(3,_minmax(0,_1fr))] [gap:18px] [@media(max-width:768px)]:[grid-template-columns:1fr]">
          <div className="metric-card [padding:22px] [border:1px_solid_var(--border-color)] [border-radius:16px] [background:var(--bg-card)] [display:grid] [gap:8px]">
            <span className="[font-size:12px] [text-transform:uppercase] [letter-spacing:0.06em] [color:var(--text-secondary)]">
              Total Orders
            </span>
            <strong className="[font-size:26px] [color:var(--text-primary)]">
              {loading ? "..." : orders.length}
            </strong>
            <span className="[font-size:12px] [color:var(--text-secondary)]">
              Lifetime purchases made
            </span>
          </div>

          <div className="metric-card [padding:22px] [border:1px_solid_var(--border-color)] [border-radius:16px] [background:var(--bg-card)] [display:grid] [gap:8px]">
            <span className="[font-size:12px] [text-transform:uppercase] [letter-spacing:0.06em] [color:var(--text-secondary)]">
              Latest Order Status
            </span>
            <strong className="[font-size:20px] [text-transform:capitalize] [color:#10b981]">
              {loading ? "..." : recentOrders[0]?.status || "No orders yet"}
            </strong>
            <span className="[font-size:12px] [color:var(--text-secondary)]">
              {recentOrders[0] ? `Ref: ${recentOrders[0].orderNumber || recentOrders[0]._id}` : "Ready to place your first order"}
            </span>
          </div>

          <div className="metric-card [padding:22px] [border:1px_solid_var(--border-color)] [border-radius:16px] [background:var(--bg-card)] [display:grid] [gap:8px]">
            <span className="[font-size:12px] [text-transform:uppercase] [letter-spacing:0.06em] [color:var(--text-secondary)]">
              Saved Address
            </span>
            <strong className="[font-size:15px] [color:var(--text-primary)] [white-space:nowrap] [overflow:hidden] [text-overflow:ellipsis]">
              {shipping ? `${shipping.city}, ${shipping.state}` : "No address saved"}
            </strong>
            <span className="[font-size:12px] [color:var(--text-secondary)]">
              {shipping ? `PIN: ${shipping.postalCode}` : "Saved automatically at checkout"}
            </span>
          </div>
        </section>

        {/* 2-Column Section: Saved Address & Quick Shortcuts */}
        <section className="dashboard-grid [display:grid] [grid-template-columns:1fr_1fr] [gap:20px] [@media(max-width:768px)]:[grid-template-columns:1fr]">
          {/* Saved Delivery Address Card */}
          <div className="dashboard-card [padding:24px] [border:1px_solid_var(--border-color)] [border-radius:18px] [background:var(--bg-card)]">
            <div className="[display:flex] [align-items:center] [justify-content:space-between] [margin-bottom:14px]">
              <div className="[display:flex] [align-items:center] [gap:8px]">
                <span className="[font-size:18px]">📍</span>
                <h3 className="[margin:0] [font-size:1.05rem] [color:var(--text-primary)]">
                  Default Delivery Address
                </h3>
              </div>
              <Link
                to="/profile"
                className="[font-size:12px] [font-weight:700] [color:var(--primary-color)] [text-decoration:none]"
              >
                {shipping ? "Change" : "Add Address"}
              </Link>
            </div>

            {shipping ? (
              <div className="[background:var(--bg-secondary)] [border:1px_solid_var(--border-color)] [border-radius:12px] [padding:16px] [font-size:13px] [line-height:1.6] [color:var(--text-secondary)]">
                <strong className="[display:block] [color:var(--text-primary)] [font-size:14px]">
                  {shipping.fullName}
                </strong>
                <div>{shipping.street}</div>
                <div>{shipping.city}, {shipping.state} - {shipping.postalCode}</div>
                <div className="[margin-top:6px] [font-weight:600] [color:var(--text-primary)]">
                  📞 Phone: {shipping.phone}
                </div>
              </div>
            ) : (
              <div className="[background:var(--bg-secondary)] [border:1px_dashed_var(--border-color)] [border-radius:12px] [padding:20px] [text-align:center] [color:var(--text-secondary)] [font-size:13px]">
                <p className="[margin:0_0_8px]">No default shipping address saved yet.</p>
                <Link
                  to="/products"
                  className="[font-size:12px] [font-weight:700] [color:var(--primary-color)]"
                >
                  Shop now and save address during checkout →
                </Link>
              </div>
            )}
          </div>

          {/* Quick Shortcuts */}
          <div className="dashboard-card [padding:24px] [border:1px_solid_var(--border-color)] [border-radius:18px] [background:var(--bg-card)]">
            <div className="[display:flex] [align-items:center] [gap:8px] [margin-bottom:16px]">
              <span className="[font-size:18px]">⚡</span>
              <h3 className="[margin:0] [font-size:1.05rem] [color:var(--text-primary)]">
                Quick Shortcuts
              </h3>
            </div>

            <div className="shortcuts-grid [display:grid] [grid-template-columns:repeat(2,_1fr)] [gap:12px]">
              <Link
                to="/orders"
                className="shortcut-item [padding:14px] [border:1px_solid_var(--border-color)] [border-radius:12px] [background:var(--bg-secondary)] [text-decoration:none] [display:flex] [align-items:center] [gap:10px] [transition:all_0.15s] hover:[border-color:var(--primary-color)]"
              >
                <span className="[font-size:20px]">📦</span>
                <div>
                  <strong className="[display:block] [font-size:13px] [color:var(--text-primary)]">
                    All Orders
                  </strong>
                  <span className="[font-size:11px] [color:var(--text-secondary)]">Track & invoices</span>
                </div>
              </Link>

              <Link
                to="/wishlist"
                className="shortcut-item [padding:14px] [border:1px_solid_var(--border-color)] [border-radius:12px] [background:var(--bg-secondary)] [text-decoration:none] [display:flex] [align-items:center] [gap:10px] [transition:all_0.15s] hover:[border-color:var(--primary-color)]"
              >
                <span className="[font-size:20px]">💖</span>
                <div>
                  <strong className="[display:block] [font-size:13px] [color:var(--text-primary)]">
                    Wishlist
                  </strong>
                  <span className="[font-size:11px] [color:var(--text-secondary)]">Saved favorites</span>
                </div>
              </Link>

              <Link
                to="/cart"
                className="shortcut-item [padding:14px] [border:1px_solid_var(--border-color)] [border-radius:12px] [background:var(--bg-secondary)] [text-decoration:none] [display:flex] [align-items:center] [gap:10px] [transition:all_0.15s] hover:[border-color:var(--primary-color)]"
              >
                <span className="[font-size:20px]">🛍️</span>
                <div>
                  <strong className="[display:block] [font-size:13px] [color:var(--text-primary)]">
                    Shopping Bag
                  </strong>
                  <span className="[font-size:11px] [color:var(--text-secondary)]">Checkout items</span>
                </div>
              </Link>

              <Link
                to="/profile"
                className="shortcut-item [padding:14px] [border:1px_solid_var(--border-color)] [border-radius:12px] [background:var(--bg-secondary)] [text-decoration:none] [display:flex] [align-items:center] [gap:10px] [transition:all_0.15s] hover:[border-color:var(--primary-color)]"
              >
                <span className="[font-size:20px]">🔒</span>
                <div>
                  <strong className="[display:block] [font-size:13px] [color:var(--text-primary)]">
                    Security
                  </strong>
                  <span className="[font-size:11px] [color:var(--text-secondary)]">Password & avatar</span>
                </div>
              </Link>
            </div>
          </div>
        </section>

        {/* Recent Orders List */}
        <section className="customer-dashboard__orders [padding:28px] [border:1px_solid_var(--border-color)] [border-radius:20px] [background:var(--bg-card)]">
          <div className="[display:flex] [justify-content:space-between] [align-items:center] [margin-bottom:20px]">
            <div>
              <p className="[margin:0_0_4px] [color:var(--primary-color)] [font-size:12px] [font-weight:800] [letter-spacing:0.12em] [text-transform:uppercase]">
                Order History
              </p>
              <h2 className="[margin:0] [font-size:1.3rem] [font-weight:800] [color:var(--text-primary)]">
                Recent Orders
              </h2>
            </div>
            <Link
              to="/orders"
              className="[font-size:13px] [font-weight:700] [color:var(--primary-color)] [text-decoration:none]"
            >
              View all orders →
            </Link>
          </div>

          {loading ? (
            <p className="[padding:30px] [text-align:center] [color:var(--text-secondary)]">
              Loading your recent orders...
            </p>
          ) : recentOrders.length === 0 ? (
            <div className="[padding:40px_20px] [text-align:center] [border:1px_dashed_var(--border-color)] [border-radius:16px] [background:var(--bg-secondary)]">
              <span className="[font-size:36px] [display:block] [margin-bottom:10px]">💄</span>
              <h3 className="[margin:0_0_6px] [font-size:1.1rem] [color:var(--text-primary)]">
                Your beauty journey starts here
              </h3>
              <p className="[margin:0_0_18px] [font-size:13px] [color:var(--text-secondary)]">
                You haven't placed any cosmetics orders yet.
              </p>
              <Link
                to="/products"
                className="[display:inline-flex] [align-items:center] [justify-content:center] [padding:12px_24px] [border-radius:10px] [background:var(--primary-color)] [color:#fff] [font-size:13px] [font-weight:700] [text-decoration:none]"
              >
                Browse Cosmetics
              </Link>
            </div>
          ) : (
            <div className="[display:grid] [gap:12px]">
              {recentOrders.map((order) => (
                <div
                  key={order._id}
                  className="[display:grid] [grid-template-columns:1.2fr_1fr_1fr_auto_auto] [align-items:center] [gap:16px] [padding:16px] [border:1px_solid_var(--border-color)] [border-radius:14px] [background:var(--bg-secondary)] [transition:all_0.15s] hover:[border-color:var(--primary-color)] [@media(max-width:768px)]:[grid-template-columns:1fr_1fr] [@media(max-width:500px)]:[grid-template-columns:1fr]"
                >
                  <div>
                    <span className="[display:block] [font-size:11px] [text-transform:uppercase] [color:var(--text-secondary)] [letter-spacing:0.06em]">
                      Order ID
                    </span>
                    <strong className="[font-size:13px] [color:var(--text-primary)]">
                      {order.orderNumber || order._id}
                    </strong>
                  </div>

                  <div>
                    <span className="[display:block] [font-size:11px] [text-transform:uppercase] [color:var(--text-secondary)] [letter-spacing:0.06em]">
                      Placed on
                    </span>
                    <span className="[font-size:13px] [color:var(--text-primary)]">
                      {new Date(order.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>

                  <div>
                    <span className="[display:block] [font-size:11px] [text-transform:uppercase] [color:var(--text-secondary)] [letter-spacing:0.06em]">
                      Amount
                    </span>
                    <strong className="[font-size:14px] [color:#e11d48]">
                      ₹{Number(order.total || 0).toFixed(2)}
                    </strong>
                  </div>

                  <div>
                    <span
                      className={`[display:inline-flex] [align-items:center] [padding:4px_10px] [border-radius:999px] [font-size:11px] [font-weight:700] [text-transform:capitalize] ${
                        order.status === "delivered"
                          ? "[background:#dcfce7] [color:#15803d]"
                          : order.status === "cancelled"
                          ? "[background:#fee2e2] [color:#b91c1c]"
                          : "[background:#fef3c7] [color:#b45309]"
                      }`}
                    >
                      ● {order.status}
                    </span>
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={() => navigate(`/orders/${order._id}`)}
                      className="[border:1px_solid_var(--border-color)] [background:var(--bg-card)] [color:var(--text-primary)] [border-radius:8px] [padding:8px_14px] [font-size:12px] [font-weight:700] [cursor:pointer] [transition:all_0.15s] hover:[border-color:var(--primary-color)] hover:[color:var(--primary-color)]"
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
