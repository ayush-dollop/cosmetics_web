import { useLocation, useNavigate } from "react-router-dom";
import { FiCheck, FiMail, FiInfo, FiMapPin } from "react-icons/fi";
import { FALLBACK_IMAGE, resolveImage } from "../../utils/resolveImage.js";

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
    <div className="min-h-screen bg-[#FAF7F2] dark:bg-[#120E0D] text-[#242120] dark:text-[#FAF7F2] pt-8 pb-16 px-4 transition-colors">
      <div className="max-w-[850px] mx-auto bg-white dark:bg-[#1E1715] border border-[#EDE3D8] dark:border-[#362B27] rounded-3xl p-7 sm:p-10 shadow-sm text-center animate-[fadeInUp_0.45s_ease-out]">
        {/* Success checkmark badge */}
        <div className="relative w-18 h-18 grid place-items-center mx-auto mb-5 animate-[fadeInScale_0.45s_ease-out]">
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-emerald-500/20 animate-ping"
            style={{ animationDuration: "2.2s" }}
          />
          <span className="relative w-18 h-18 grid place-items-center rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-lg">
            <FiCheck className="text-3xl stroke-[2.8]" />
          </span>
        </div>

        <p className="uppercase tracking-[0.16em] text-emerald-600 dark:text-emerald-400 text-xs font-bold mb-2">
          Order Confirmed
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#3B2926] dark:text-[#FAF7F2] mb-3">
          Thank you for your order!
        </h1>
        <p className="mx-auto mb-6 max-w-[550px] text-sm text-[#242120]/70 dark:text-[#D6CCC2]">
          We have received your cosmetics order and are preparing it for delivery.
        </p>

        {/* Email status notice */}
        {confirmationEmailSent === true && (
          <div className="max-w-[550px] mx-auto mb-6 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-3 text-xs text-emerald-800 dark:text-emerald-300 flex items-center justify-center gap-2">
            <FiMail className="text-base shrink-0" />
            <span>A confirmation email with your order receipt has been sent to your registered email.</span>
          </div>
        )}
        {confirmationEmailSent === false && (
          <div className="max-w-[550px] mx-auto mb-6 rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 text-xs text-amber-800 dark:text-amber-300 flex items-center justify-center gap-2">
            <FiInfo className="text-base shrink-0" />
            <span>Your order is confirmed and saved in your account dashboard.</span>
          </div>
        )}

        {/* Key order metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-7 animate-[fadeInUp_0.55s_ease-out]">
          <div className="bg-[#FAF7F2] dark:bg-[#120E0D] border border-[#EDE3D8] dark:border-[#362B27] rounded-2xl p-4 grid gap-1.5 transition-transform duration-200 hover:-translate-y-0.5">
            <span className="text-[11px] uppercase tracking-wider text-[#242120]/60 dark:text-[#9E9188]">Order Reference</span>
            <strong className="text-xs sm:text-sm font-mono text-[#3B2926] dark:text-[#FAF7F2] break-all">
              {order?.orderNumber || order?._id || "-"}
            </strong>
          </div>
          <div className="bg-[#FAF7F2] dark:bg-[#120E0D] border border-[#EDE3D8] dark:border-[#362B27] rounded-2xl p-4 grid gap-1.5 transition-transform duration-200 hover:-translate-y-0.5">
            <span className="text-[11px] uppercase tracking-wider text-[#242120]/60 dark:text-[#9E9188]">Payment Method</span>
            <strong className="text-sm text-emerald-600 dark:text-emerald-400">
              {paymentMethodLabel}
            </strong>
          </div>
          <div className="bg-[#FAF7F2] dark:bg-[#120E0D] border border-[#EDE3D8] dark:border-[#362B27] rounded-2xl p-4 grid gap-1.5 transition-transform duration-200 hover:-translate-y-0.5">
            <span className="text-[11px] uppercase tracking-wider text-[#242120]/60 dark:text-[#9E9188]">Total Amount</span>
            <strong className="text-base font-serif text-[#3B2926] dark:text-[#D9A6A0]">
              ₹{Number(order?.total || 0).toFixed(2)}
            </strong>
          </div>
        </div>

        {/* Delivery Address Card */}
        {shipping && (
          <div className="text-left bg-[#FAF7F2] dark:bg-[#120E0D] border border-[#EDE3D8] dark:border-[#362B27] rounded-2xl p-5 mb-7">
            <div className="flex items-center gap-2 mb-2.5">
              <FiMapPin className="text-base text-[#3B2926] dark:text-[#D9A6A0] shrink-0" />
              <strong className="text-xs uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2]">
                Shipping & Delivery Address
              </strong>
            </div>
            <div className="grid gap-1 text-sm text-[#242120]/75 dark:text-[#D6CCC2]">
              <strong className="text-[#3B2926] dark:text-[#FAF7F2]">{shipping.fullName}</strong>
              <span>{shipping.street}</span>
              <span>
                {shipping.city}, {shipping.state} - {shipping.postalCode} ({shipping.country || "India"})
              </span>
              <span>
                <strong className="text-[#3B2926] dark:text-[#FAF7F2]">Contact Phone:</strong> {shipping.phone}
              </span>
            </div>
          </div>
        )}

        {/* Ordered items brief */}
        {order?.items?.length > 0 && (
          <div className="text-left border border-[#EDE3D8] dark:border-[#362B27] rounded-2xl p-5 mb-7">
            <strong className="block text-xs uppercase text-[#242120]/60 dark:text-[#9E9188] tracking-wider mb-3">
              Ordered Items ({order.items.length})
            </strong>
            <div className="grid gap-2.5">
              {order.items.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between gap-3 py-2 border-b border-[#EDE3D8] dark:border-[#362B27] last:border-b-0"
                >
                  <div className="flex items-center gap-3">
                    {item.image && (
                      <img
                        src={resolveImage(item.image)}
                        alt={item.name}
                        onError={(e) => {
                          e.target.src = FALLBACK_IMAGE;
                        }}
                        className="w-11 h-11 rounded-lg object-contain bg-[#FAF7F2] dark:bg-[#120E0D]"
                      />
                    )}
                    <div>
                      <strong className="block text-xs text-[#3B2926] dark:text-[#FAF7F2]">
                        {item.name}
                      </strong>
                      <span className="text-xs text-[#242120]/60 dark:text-[#D6CCC2]">
                        Qty: {item.quantity}
                      </span>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-[#3B2926] dark:text-[#FAF7F2]">
                    ₹{Number(item.itemTotal || item.price * item.quantity || 0).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 animate-[fadeInUp_0.65s_ease-out]">
          {order?._id && (
            <button
              type="button"
              className="w-full sm:w-auto rounded-full px-7 py-3.5 text-xs font-bold uppercase tracking-wider bg-[#3B2926] dark:bg-[#D9A6A0] hover:opacity-90 hover:-translate-y-0.5 text-[#FAF7F2] dark:text-[#120E0D] shadow-md transition-all active:scale-95"
              onClick={() => navigate(`/orders/${order._id}`)}
            >
              Track / View Order Details
            </button>
          )}
          <button
            type="button"
            className="w-full sm:w-auto border border-[#EDE3D8] dark:border-[#362B27] rounded-full px-6 py-3.5 text-xs font-bold uppercase tracking-wider bg-[#FAF7F2] dark:bg-[#120E0D] text-[#3B2926] dark:text-[#FAF7F2] hover:border-[#D9A6A0] hover:-translate-y-0.5 transition-all active:scale-95"
            onClick={() => navigate("/orders")}
          >
            All Orders
          </button>
          <button
            type="button"
            className="w-full sm:w-auto border border-[#EDE3D8] dark:border-[#362B27] rounded-full px-6 py-3.5 text-xs font-bold uppercase tracking-wider bg-[#FAF7F2] dark:bg-[#120E0D] text-[#3B2926] dark:text-[#FAF7F2] hover:border-[#D9A6A0] hover:-translate-y-0.5 transition-all active:scale-95"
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
