import { useLocation, useNavigate } from "react-router-dom";
import { FiCheck, FiMail, FiInfo, FiMapPin } from "react-icons/fi";

const OrderConfirmationPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const order = location.state?.order || null;
  const confirmationEmailSent = location.state?.confirmationEmailSent;

  const shipping = order?.shippingAddress;
  const paymentMethodLabel =
    order?.paymentMethod === "cod"
      ? "Cash on Delivery (COD)"
      : (order?.paymentMethod || "COD").toUpperCase();

  return (
    <div className="order-confirmation-page [max-width:850px] [margin:96px_auto_48px] [padding:0_20px_48px]">
      <div className="order-confirmation-card [background:var(--bg-card)] [border:1px_solid_var(--border-color)] [border-radius:22px] [padding:36px_28px] [box-shadow:0_12px_35px_rgba(0,_0,_0,_0.04)] [text-align:center]">
        {/* Success checkmark badge */}
        <div className="confirmation-badge [width:72px] [height:72px] [display:grid] [place-items:center] [margin:0_auto_16px] [border-radius:50%] [background:linear-gradient(135deg,_#10b981,_#059669)] [color:#fff] [box-shadow:0_8px_20px_rgba(16,_185,_129,_0.3)]">
          <FiCheck className="text-3xl" />
        </div>

        <p className="eyebrow [text-transform:uppercase] [letter-spacing:0.12em] [color:#10b981] [font-size:12px] [font-weight:700] [margin:0_0_8px]">
          Order Confirmed
        </p>
        <h1 className="[margin:0_0_12px] [font-size:clamp(1.8rem,_3vw,_2.2rem)] [color:var(--text-primary)] [font-weight:800]">
          Thank you for your order!
        </h1>
        <p className="[margin:0_auto_24px] [max-width:550px] [font-size:14px] [color:var(--text-secondary)]">
          We have received your cosmetics order and are preparing it for delivery.
        </p>

        {/* Email status notice */}
        {confirmationEmailSent === true && (
          <div className="[max-width:550px] [margin:0_auto_24px] [border-radius:12px] [border:1px_solid_#a7f3d0] [background:#ecfdf5] [padding:12px_16px] [font-size:13px] [color:#065f46] [display:flex] [align-items:center] [justify-content:center] [gap:8px]">
            <FiMail className="text-base shrink-0" />
            <span>A confirmation email with your order receipt has been sent to your registered email.</span>
          </div>
        )}
        {confirmationEmailSent === false && (
          <div className="[max-width:550px] [margin:0_auto_24px] [border-radius:12px] [border:1px_solid_#fed7aa] [background:#fff7ed] [padding:12px_16px] [font-size:13px] [color:#9a3412] [display:flex] [align-items:center] [justify-content:center] [gap:8px]">
            <FiInfo className="text-base shrink-0" />
            <span>Your order is confirmed and saved in your account dashboard.</span>
          </div>
        )}

        {/* Key order metrics */}
        <div className="confirmation-summary [display:grid] [grid-template-columns:repeat(3,_minmax(0,_1fr))] [gap:16px] [margin-bottom:28px] [&_div]:[background:var(--bg-secondary)] [&_div]:[border:1px_solid_var(--border-color)] [&_div]:[border-radius:14px] [&_div]:[padding:16px] [&_div]:[display:grid] [&_div]:[gap:6px] [&_span]:[color:var(--text-secondary)] [&_span]:[font-size:11px] [&_span]:[text-transform:uppercase] [&_span]:[letter-spacing:0.08em] [@media(max-width:640px)]:[grid-template-columns:1fr]">
          <div>
            <span>Order Reference</span>
            <strong className="[font-size:14px] [color:var(--text-primary)]">
              {order?.orderNumber || order?._id || "-"}
            </strong>
          </div>
          <div>
            <span>Payment Method</span>
            <strong className="[font-size:14px] [color:#10b981]">
              {paymentMethodLabel}
            </strong>
          </div>
          <div>
            <span>Total Amount</span>
            <strong className="[font-size:15px] font-serif [color:#3B2926]">
              ₹{Number(order?.total || 0).toFixed(2)}
            </strong>
          </div>
        </div>

        {/* Delivery Address Card */}
        {shipping && (
          <div className="confirmation-address-box [text-align:left] [background:var(--bg-secondary)] [border:1px_solid_var(--border-color)] [border-radius:14px] [padding:20px] [margin-bottom:28px]">
            <div className="[display:flex] [align-items:center] [gap:8px] [margin-bottom:10px]">
              <FiMapPin className="text-base text-[#3B2926] shrink-0" />
              <strong className="[font-size:14px] [text-transform:uppercase] [letter-spacing:0.06em] [color:var(--text-primary)]">
                Shipping & Delivery Address
              </strong>
            </div>
            <div className="[display:grid] [gap:4px] [font-size:14px] [color:var(--text-secondary)] [line-height:1.6]">
              <strong className="[color:var(--text-primary)]">{shipping.fullName}</strong>
              <span>{shipping.street}</span>
              <span>
                {shipping.city}, {shipping.state} - {shipping.postalCode} ({shipping.country || "India"})
              </span>
              <span>
                <strong>Contact Phone:</strong> {shipping.phone}
              </span>
            </div>
          </div>
        )}

        {/* Ordered items brief */}
        {order?.items?.length > 0 && (
          <div className="confirmation-items [text-align:left] [border:1px_solid_var(--border-color)] [border-radius:14px] [padding:20px] [margin-bottom:28px]">
            <strong className="[display:block] [font-size:13px] [text-transform:uppercase] [color:var(--text-secondary)] [letter-spacing:0.06em] [margin-bottom:12px]">
              Ordered Items ({order.items.length})
            </strong>
            <div className="[display:grid] [gap:10px]">
              {order.items.map((item, idx) => (
                <div
                  key={idx}
                  className="[display:flex] [align-items:center] [justify-content:space-between] [gap:12px] [padding:8px_0] [border-bottom:1px_solid_var(--border-color)] last:[border-bottom:none]"
                >
                  <div className="[display:flex] [align-items:center] [gap:12px]">
                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="[width:44px] [height:44px] [border-radius:8px] [object-fit:cover]"
                      />
                    )}
                    <div>
                      <strong className="[display:block] [font-size:13px] [color:var(--text-primary)]">
                        {item.name}
                      </strong>
                      <span className="[font-size:12px] [color:var(--text-secondary)]">
                        Qty: {item.quantity}
                      </span>
                    </div>
                  </div>
                  <span className="[font-size:13px] [font-weight:700] [color:var(--text-primary)]">
                    ₹{Number(item.itemTotal || item.price * item.quantity || 0).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="confirmation-actions [display:flex] [align-items:center] [justify-content:center] [gap:14px] [flex-wrap:wrap] [@media(max-width:640px)]:[display:grid]">
          {order?._id && (
            <button
              type="button"
              className="[border:none] [border-radius:999px] [padding:14px_28px] [font-size:13px] [font-weight:700] [text-transform:uppercase] [letter-spacing:0.1em] [cursor:pointer] [background:#3B2926] hover:[background:#242120] [color:#FAF7F2] [box-shadow:0_6px_16px_rgba(59,_41,_38,_0.2)] transition"
              onClick={() => navigate(`/orders/${order._id}`)}
            >
              Track / View Order Details
            </button>
          )}
          <button
            type="button"
            className="[border:1px_solid_var(--border-color)] [border-radius:12px] [padding:14px_22px] [font-size:14px] [font-weight:700] [cursor:pointer] [background:var(--bg-secondary)] [color:var(--text-primary)]"
            onClick={() => navigate("/orders")}
          >
            All Orders
          </button>
          <button
            type="button"
            className="[border:1px_solid_var(--border-color)] [border-radius:12px] [padding:14px_22px] [font-size:14px] [font-weight:700] [cursor:pointer] [background:var(--bg-secondary)] [color:var(--text-primary)]"
            onClick={() => navigate("/products")}
          >
            Continue Shopping
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmationPage;
