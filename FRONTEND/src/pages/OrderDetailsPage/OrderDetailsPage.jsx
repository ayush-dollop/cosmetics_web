import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FiMapPin, FiCreditCard, FiCheck } from "react-icons/fi";
import { get, patch } from "../../services/api";
import { useAuth } from "../../context/useAuth.js";
import { useToast } from "../../components/common/Toast/useToast.js";
import { FALLBACK_IMAGE } from "../../utils/resolveImage.js";

const ORDER_STEPS = ["pending", "confirmed", "shipped", "delivered"];

const OrderDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const toast = useToast();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [canceling, setCanceling] = useState(false);

  const fetchOrder = useCallback(async () => {
    try {
      setLoading(true);
      const response = await get(`/orders/${id}`);
      setOrder(response?.data || null);
      setError("");
    } catch (err) {
      setError(err.message || "Unable to load order details.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    fetchOrder();
  }, [fetchOrder, isAuthenticated, navigate]);

  const handleCancelOrder = async () => {
    if (!window.confirm("Are you sure you want to cancel this order? This action cannot be undone.")) {
      return;
    }

    try {
      setCanceling(true);
      const response = await patch(`/orders/${id}/cancel`, {});
      setOrder(response?.data || order);
      setError("");
      toast.success("Order cancelled successfully.");
    } catch (err) {
      setError(err.message || "Unable to cancel this order.");
    } finally {
      setCanceling(false);
    }
  };

  const canCancel = order && ["pending", "confirmed"].includes(order.status);
  const shipping = order?.shippingAddress;

  const currentStepIndex = order?.status === "cancelled" ? -1 : ORDER_STEPS.indexOf(order?.status || "pending");

  if (!isAuthenticated) return null;

  if (loading) {
    return (
      <div className="order-details-page [max-width:1100px] [margin:96px_auto_48px] [padding:0_20px]">
        <div className="[background:var(--bg-card)] [border:1px_solid_var(--border-color)] [border-radius:18px] [padding:48px] [text-align:center] [color:var(--text-secondary)]">
          Loading order details...
        </div>
      </div>
    );
  }

  if (error && !order) {
    return (
      <div className="order-details-page [max-width:1100px] [margin:96px_auto_48px] [padding:0_20px]">
        <div className="order-details-card [background:var(--bg-card)] [border:1px_solid_var(--border-color)] [border-radius:18px] [padding:32px]">
          <div className="[background:#fef2f2] [color:#b91c1c] [border:1px_solid:#fecaca] [padding:16px] [border-radius:10px] [margin-bottom:20px]">
            {error}
          </div>
          <button
            type="button"
            className="[border:none] [border-radius:10px] [padding:12px_20px] [font-weight:700] [cursor:pointer] [background:var(--primary-color)] [color:#fff]"
            onClick={() => navigate("/orders")}
          >
            Back to All Orders
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="order-details-page [max-width:1100px] [margin:96px_auto_48px] [padding:0_20px_48px]">
      <div className="order-details-card [background:var(--bg-card)] [border:1px_solid_var(--border-color)] [border-radius:20px] [padding:28px] [box-shadow:0_12px_30px_rgba(0,_0,_0,_0.03)]">
        {/* Header with Back button and Status tag */}
        <div className="order-details-header [display:flex] [align-items:center] [justify-content:space-between] [gap:16px] [margin-bottom:24px] [@media(max-width:700px)]:[display:grid]">
          <div>
            <button
              type="button"
              onClick={() => navigate("/orders")}
              className="[border:none] [background:transparent] [color:var(--text-secondary)] [font-size:13px] [font-weight:600] [cursor:pointer] [display:flex] [align-items:center] [gap:4px] [margin-bottom:6px]"
            >
              ← Back to My Orders
            </button>
            <h1 className="[margin:0] [color:var(--text-primary)] [font-size:clamp(1.5rem,_2.5vw,_2rem)] [font-weight:800]">
              Order #{order?.orderNumber || order?._id}
            </h1>
            <span className="[font-size:13px] [color:var(--text-secondary)]">
              Placed on {order && new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
            </span>
          </div>

          <div className="[display:flex] [align-items:center] [gap:12px]">
            <span
              className={`[display:inline-flex] [align-items:center] [padding:8px_16px] [border-radius:999px] [font-size:13px] [font-weight:700] [text-transform:capitalize] ${
                order?.status === "delivered"
                  ? "[background:#dcfce7] [color:#15803d]"
                  : order?.status === "cancelled"
                  ? "[background:#fee2e2] [color:#b91c1c]"
                  : order?.status === "shipped"
                  ? "[background:#e0e7ff] [color:#4338ca]"
                  : "[background:#fef3c7] [color:#b45309]"
              }`}
            >
              ● {order?.status}
            </span>
          </div>
        </div>

        {/* Visual Delivery Stepper */}
        {order?.status !== "cancelled" ? (
          <div className="order-stepper-box [background:var(--bg-secondary)] [border:1px_solid_var(--border-color)] [border-radius:14px] [padding:20px] [margin-bottom:28px]">
            <div className="[display:grid] [grid-template-columns:repeat(4,_1fr)] [gap:8px] [position:relative] [@media(max-width:600px)]:[grid-template-columns:1fr] [@media(max-width:600px)]:[gap:14px]">
              {ORDER_STEPS.map((step, idx) => {
                const isCompleted = idx <= currentStepIndex;
                const isCurrent = idx === currentStepIndex;
                const labels = {
                  pending: "Order Placed",
                  confirmed: "Confirmed",
                  shipped: "Shipped",
                  delivered: "Delivered",
                };

                return (
                  <div key={step} className="step-node [display:flex] [align-items:center] [gap:10px]">
                    <div
                      className={`[width:32px] [height:32px] [border-radius:50%] [display:grid] [place-items:center] [font-size:13px] [font-weight:700] [flex-shrink:0] ${
                        isCompleted
                          ? "[background:#10b981] [color:#fff]"
                          : "[background:var(--border-color)] [color:var(--text-secondary)]"
                      }`}
                    >
                      {isCompleted ? <FiCheck className="text-sm stroke-[3]" /> : idx + 1}
                    </div>
                    <div>
                      <strong className={`[display:block] [font-size:13px] ${isCurrent ? "[color:var(--text-primary)]" : "[color:var(--text-secondary)]"}`}>
                        {labels[step]}
                      </strong>
                      <span className="[font-size:11px] [color:var(--text-secondary)]">
                        {isCompleted ? "Done" : "Pending"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="[background:#fef2f2] [border:1px_solid:#fecaca] [color:#991b1b] [padding:16px_20px] [border-radius:14px] [margin-bottom:28px] [font-size:14px]">
            <strong>This order has been cancelled.</strong> If payment was deducted, a refund will be processed within 5-7 business days.
          </div>
        )}

        {/* 2-Column Meta: Shipping Address + Payment Info */}
        <div className="order-info-grid [display:grid] [grid-template-columns:repeat(2,_minmax(0,_1fr))] [gap:20px] [margin-bottom:28px] [@media(max-width:700px)]:[grid-template-columns:1fr]">
          {/* Shipping Address */}
          <div className="info-card [background:var(--bg-secondary)] [border:1px_solid_var(--border-color)] [border-radius:14px] [padding:20px]">
            <div className="[display:flex] [align-items:center] [gap:8px] [margin-bottom:12px]">
              <FiMapPin className="text-base text-[#3B2926] shrink-0" />
              <strong className="[font-size:13px] [text-transform:uppercase] [letter-spacing:0.06em] [color:var(--text-primary)]">
                Shipping Address
              </strong>
            </div>
            {shipping ? (
              <div className="[display:grid] [gap:4px] [font-size:14px] [color:var(--text-secondary)] [line-height:1.6]">
                <strong className="[color:var(--text-primary)] [font-size:15px]">{shipping.fullName}</strong>
                <span>{shipping.street}</span>
                <span>
                  {shipping.city}, {shipping.state} - {shipping.postalCode}
                </span>
                <span>
                  <strong className="[color:var(--text-primary)]">Phone:</strong> {shipping.phone}
                </span>
              </div>
            ) : (
              <div className="[font-size:13px] [color:var(--text-secondary)]">
                Customer: <strong>{order?.user?.name || user?.name}</strong>
              </div>
            )}
          </div>

          {/* Payment & Order Summary */}
          <div className="info-card [background:var(--bg-secondary)] [border:1px_solid_var(--border-color)] [border-radius:14px] [padding:20px]">
            <div className="[display:flex] [align-items:center] [gap:8px] [margin-bottom:12px]">
              <FiCreditCard className="text-base text-[#3B2926] shrink-0" />
              <strong className="[font-size:13px] [text-transform:uppercase] [letter-spacing:0.06em] [color:var(--text-primary)]">
                Payment & Billing
              </strong>
            </div>
            <div className="[display:grid] [gap:6px] [font-size:14px] [color:var(--text-secondary)]">
              <div className="[display:flex] [justify-content:space-between]">
                <span>Payment Method:</span>
                <strong className="[color:var(--text-primary)]">
                  {order?.paymentMethod === "cod" ? "Cash on Delivery (COD)" : (order?.paymentMethod || "COD").toUpperCase()}
                </strong>
              </div>
              <div className="[display:flex] [justify-content:space-between]">
                <span>Payment Status:</span>
                <span className={`[font-weight:700] ${order?.paymentStatus === "paid" ? "[color:#15803d]" : "[color:#b45309]"}`}>
                  {order?.paymentStatus || "pending"}
                </span>
              </div>
              <div className="[display:flex] [justify-content:space-between]">
                <span>Coupon Applied:</span>
                <strong className="[color:#3B2926]">{order?.couponCode || "None"}</strong>
              </div>
              <div className="[display:flex] [justify-content:space-between] [padding-top:6px] [border-top:1px_solid_var(--border-color)]">
                <span className="[font-weight:700] [color:var(--text-primary)]">Total Paid / Payable:</span>
                <strong className="[font-size:16px] font-serif [color:#3B2926]">₹{Number(order?.total || 0).toFixed(2)}</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Product Items Table */}
        <h3 className="[margin:0_0_14px] [font-size:1.1rem] [color:var(--text-primary)]">
          Ordered Products ({order?.items?.length || 0})
        </h3>
        <div className="order-product-list [display:grid] [gap:12px] [margin-bottom:28px]">
          {order?.items?.map((item, index) => (
            <div
              key={index}
              className="order-product-row [display:grid] [grid-template-columns:72px_1fr_auto] [gap:16px] [align-items:center] [padding:12px] [border:1px_solid_var(--border-color)] [border-radius:12px] [background:var(--bg-secondary)]"
            >
              <img
                src={item.image}
                alt={item.name}
                className="[width:72px] [height:72px] [object-fit:cover] [border-radius:10px]"
                onError={(e) => {
                  e.target.src = FALLBACK_IMAGE;
                }}
              />
              <div className="[display:flex] [flex-direction:column] [gap:4px] [color:var(--text-primary)]">
                <strong className="[font-size:14px]">{item.name}</strong>
                <span className="[font-size:13px] [color:var(--text-secondary)]">
                  Quantity: {item.quantity} × ₹{Number(item.price || 0).toFixed(2)}
                </span>
              </div>
              <div className="[text-align:right]">
                <strong className="[font-size:15px] [color:var(--text-primary)]">
                  ₹{Number(item.itemTotal || item.price * item.quantity).toFixed(2)}
                </strong>
              </div>
            </div>
          ))}
        </div>

        {/* Bill Summary Breakdown */}
        <div className="order-summary-box [display:grid] [gap:10px] [background:var(--bg-secondary)] [border:1px_solid_var(--border-color)] [border-radius:14px] [padding:20px] [margin-bottom:28px]">
          <div className="[display:flex] [justify-content:space-between] [font-size:14px] [color:var(--text-secondary)]">
            <span>Items Subtotal</span>
            <span className="[color:var(--text-primary)] [font-weight:600]">
              ₹{Number(order?.subtotal || 0).toFixed(2)}
            </span>
          </div>
          <div className="[display:flex] [justify-content:space-between] [font-size:14px] [color:#15803d]">
            <span>Discount Applied</span>
            <span className="[font-weight:700]">-₹{Number(order?.discount || 0).toFixed(2)}</span>
          </div>
          <div className="[display:flex] [justify-content:space-between] [font-size:14px] [color:var(--text-secondary)]">
            <span>Delivery Fee</span>
            <span className={`[font-weight:600] ${Number(order?.deliveryFee || 0) === 0 ? "[color:#15803d]" : "[color:var(--text-primary)]"}`}>
              {Number(order?.deliveryFee || 0) === 0 ? "FREE" : `₹${Number(order?.deliveryFee || 0).toFixed(2)}`}
            </span>
          </div>
          <div className="[height:1px] [background:var(--border-color)] [margin:4px_0]" />
          <div className="[display:flex] [justify-content:space-between] [font-size:1.15rem] [font-weight:700] [color:var(--text-primary)]">
            <span>Grand Total</span>
            <strong className="font-serif [color:#3B2926]">₹{Number(order?.total || 0).toFixed(2)}</strong>
          </div>
        </div>

        {/* Actions Bar */}
        <div className="order-actions [display:flex] [align-items:center] [gap:12px] [flex-wrap:wrap]">
          {canCancel && (
            <button
              type="button"
              className="[border:none] [border-radius:10px] [padding:12px_22px] [font-weight:700] [cursor:pointer] [background:#ef4444] [color:#fff] [font-size:14px] [transition:opacity_0.15s] hover:[opacity:0.9] disabled:[opacity:0.6]"
              onClick={handleCancelOrder}
              disabled={canceling}
            >
              {canceling ? "Cancelling..." : "Cancel Order"}
            </button>
          )}
          <button
            type="button"
            className="[border:1px_solid_var(--border-color)] [border-radius:10px] [padding:12px_22px] [font-weight:700] [cursor:pointer] [background:var(--bg-secondary)] [color:var(--text-primary)] [font-size:14px]"
            onClick={() => navigate("/orders")}
          >
            Back to Orders
          </button>
          <button
            type="button"
            className="[border:none] [border-radius:10px] [padding:12px_22px] [font-weight:700] [cursor:pointer] [background:var(--primary-color)] [color:#fff] [font-size:14px]"
            onClick={() => navigate("/products")}
          >
            Continue Shopping
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailsPage;
