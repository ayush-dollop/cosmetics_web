import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FiMapPin, FiCreditCard, FiCheck } from "react-icons/fi";
import { get, patch } from "../../services/api";
import orderService from "../../services/orderService.js";
import { useAuth } from "../../context/useAuth.js";
import { useToast } from "../../components/common/Toast/useToast.js";
import { useConfirm } from "../../components/common/ConfirmModal/useConfirm.js";
import { FALLBACK_IMAGE, resolveImage } from "../../utils/resolveImage.js";

const ORDER_STEPS = ["pending", "confirmed", "shipped", "delivered"];

const OrderDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const toast = useToast();
  const confirm = useConfirm();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [canceling, setCanceling] = useState(false);
  const [showReturnForm, setShowReturnForm] = useState(false);
  const [returnReason, setReturnReason] = useState("Product damaged/unsatisfactory");
  const [returnComments, setReturnComments] = useState("");
  const [requestingReturn, setRequestingReturn] = useState(false);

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
    const confirmed = await confirm({
      title: "Cancel This Order?",
      message: "Are you sure you want to cancel this order? This action cannot be undone.",
      confirmText: "Cancel Order",
      cancelText: "Keep Order",
      variant: "danger",
    });
    if (!confirmed) return;

    try {
      setCanceling(true);
      const response = await patch(`/orders/${id}/cancel`, {});
      setOrder(response?.data || order);
      setError("");
      toast.success("Order cancelled successfully.");
    } catch (err) {
      setError(err.message || "Unable to cancel this order.");
      toast.error(err.message || "Unable to cancel this order.");
    } finally {
      setCanceling(false);
    }
  };

  const handleSubmitReturn = async (e) => {
    e.preventDefault();
    try {
      setRequestingReturn(true);
      const res = await orderService.requestReturn(id, {
        reason: returnReason,
        comments: returnComments,
      });
      setOrder(res?.data || order);
      setShowReturnForm(false);
      toast.success("Return request submitted successfully.");
    } catch (err) {
      toast.error(err.message || "Unable to submit return request.");
    } finally {
      setRequestingReturn(false);
    }
  };

  const canCancel = order && ["pending", "confirmed"].includes(order.status);
  const canReturn = order && order.status === "delivered";
  const shipping = order?.shippingAddress;

  const currentStepIndex = order?.status === "cancelled" ? -1 : ORDER_STEPS.indexOf(order?.status || "pending");

  if (!isAuthenticated) return null;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] dark:bg-[#120E0D] pt-8 pb-16 px-4">
        <div className="max-w-[1100px] mx-auto bg-white dark:bg-[#1E1715] border border-[#EDE3D8] dark:border-[#362B27] rounded-2xl p-12 text-center text-sm text-[#242120]/70 dark:text-[#D6CCC2]">
          Loading order details...
        </div>
      </div>
    );
  }

  if (error && !order) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] dark:bg-[#120E0D] pt-8 pb-16 px-4">
        <div className="max-w-[1100px] mx-auto bg-white dark:bg-[#1E1715] border border-[#EDE3D8] dark:border-[#362B27] rounded-2xl p-8">
          <div className="bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-200 border border-rose-200 dark:border-rose-900/50 p-4 rounded-xl mb-5 text-sm">
            {error}
          </div>
          <button
            type="button"
            className="rounded-full px-6 py-2.5 font-bold bg-[#3B2926] dark:bg-[#D9A6A0] text-[#FAF7F2] dark:text-[#120E0D] text-xs uppercase tracking-wider"
            onClick={() => navigate("/orders")}
          >
            Back to All Orders
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF7F2] dark:bg-[#120E0D] text-[#242120] dark:text-[#FAF7F2] pt-8 pb-16 px-4 transition-colors">
      <div className="max-w-[1100px] mx-auto bg-white dark:bg-[#1E1715] border border-[#EDE3D8] dark:border-[#362B27] rounded-3xl p-6 sm:p-8 shadow-xs">
        {/* Header with Back button and Status tag */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <button
              type="button"
              onClick={() => navigate("/orders")}
              className="text-[#242120]/70 dark:text-[#D6CCC2] hover:text-[#3B2926] dark:hover:text-[#D9A6A0] text-xs font-semibold flex items-center gap-1 mb-2"
            >
              ← Back to My Orders
            </button>
            <h1 className="m-0 font-serif text-2xl sm:text-3xl font-bold text-[#3B2926] dark:text-[#FAF7F2] break-all">
              Order #{order?.orderNumber || order?._id}
            </h1>
            <span className="text-xs text-[#242120]/60 dark:text-[#9E9188]">
              Placed on {order && new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`inline-flex items-center px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                order?.status === "delivered"
                  ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300"
                  : order?.status === "cancelled"
                  ? "bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300"
                  : order?.status === "shipped"
                  ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300"
                  : "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300"
              }`}
            >
              ● {order?.status?.replace("_", " ")}
            </span>
          </div>
        </div>

        {/* Visual Delivery Stepper */}
        {order?.status !== "cancelled" ? (
          <div className="bg-[#FAF7F2] dark:bg-[#120E0D] border border-[#EDE3D8] dark:border-[#362B27] rounded-2xl p-5 mb-7">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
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
                  <div key={step} className="flex items-center gap-2.5">
                    <div
                      className={`w-8 h-8 rounded-full grid place-items-center text-xs font-bold shrink-0 ${
                        isCompleted
                          ? "bg-emerald-600 text-white"
                          : "bg-[#EDE3D8] dark:bg-[#2B221F] text-[#3B2926] dark:text-[#9E9188]"
                      }`}
                    >
                      {isCompleted ? <FiCheck className="text-sm stroke-[3]" /> : idx + 1}
                    </div>
                    <div>
                      <strong className={`block text-xs ${isCurrent ? "text-[#3B2926] dark:text-[#FAF7F2]" : "text-[#242120]/70 dark:text-[#D6CCC2]"}`}>
                        {labels[step]}
                      </strong>
                      <span className="text-[11px] text-[#242120]/50 dark:text-[#9E9188]">
                        {isCompleted ? "Done" : "Pending"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 text-rose-800 dark:text-rose-200 px-5 py-4 rounded-2xl mb-7 text-xs sm:text-sm">
            <strong>This order has been cancelled.</strong> If payment was deducted, a refund will be processed within 5–7 business days.
          </div>
        )}

        {/* 2-Column Meta: Shipping Address + Payment Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-7">
          {/* Shipping Address */}
          <div className="bg-[#FAF7F2] dark:bg-[#120E0D] border border-[#EDE3D8] dark:border-[#362B27] rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <FiMapPin className="text-base text-[#3B2926] dark:text-[#D9A6A0] shrink-0" />
              <strong className="text-xs uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2]">
                Shipping Address
              </strong>
            </div>
            {shipping ? (
              <div className="grid gap-1 text-sm text-[#242120]/75 dark:text-[#D6CCC2]">
                <strong className="text-[#3B2926] dark:text-[#FAF7F2] text-base">{shipping.fullName}</strong>
                <span>{shipping.street}</span>
                <span>
                  {shipping.city}, {shipping.state} - {shipping.postalCode}
                </span>
                <span>
                  <strong className="text-[#3B2926] dark:text-[#FAF7F2]">Phone:</strong> {shipping.phone}
                </span>
              </div>
            ) : (
              <div className="text-xs text-[#242120]/70 dark:text-[#D6CCC2]">
                Customer: <strong>{order?.user?.name || user?.name}</strong>
              </div>
            )}
          </div>

          {/* Payment & Order Summary */}
          <div className="bg-[#FAF7F2] dark:bg-[#120E0D] border border-[#EDE3D8] dark:border-[#362B27] rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <FiCreditCard className="text-base text-[#3B2926] dark:text-[#D9A6A0] shrink-0" />
              <strong className="text-xs uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2]">
                Payment & Billing
              </strong>
            </div>
            <div className="grid gap-2 text-xs sm:text-sm text-[#242120]/75 dark:text-[#D6CCC2]">
              <div className="flex justify-between">
                <span>Payment Method:</span>
                <strong className="text-[#3B2926] dark:text-[#FAF7F2]">
                  {order?.paymentMethod === "cod" ? "Cash on Delivery (COD)" : (order?.paymentMethod || "COD").toUpperCase()}
                </strong>
              </div>
              <div className="flex justify-between">
                <span>Payment Status:</span>
                <span className={`font-bold capitalize ${order?.paymentStatus === "paid" ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"}`}>
                  {order?.paymentStatus || "pending"}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Coupon Applied:</span>
                <strong className="text-[#3B2926] dark:text-[#D9A6A0]">{order?.couponCode || "None"}</strong>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#EDE3D8] dark:border-[#362B27]">
                <span className="font-bold text-[#3B2926] dark:text-[#FAF7F2]">Total Paid / Payable:</span>
                <strong className="text-base font-serif text-[#3B2926] dark:text-[#D9A6A0]">₹{Number(order?.total || 0).toFixed(2)}</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Product Items Table */}
        <h3 className="m-0 mb-3.5 font-serif text-lg font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
          Ordered Products ({order?.items?.length || 0})
        </h3>
        <div className="grid gap-3 mb-7">
          {order?.items?.map((item, index) => (
            <div
              key={index}
              className="grid grid-cols-[56px_1fr] sm:grid-cols-[64px_1fr_auto] gap-3 sm:gap-4 items-center p-3 border border-[#EDE3D8] dark:border-[#362B27] rounded-2xl bg-[#FAF7F2] dark:bg-[#120E0D]"
            >
              <img
                src={resolveImage(item.image)}
                alt={item.name}
                className="w-14 h-14 sm:w-16 sm:h-16 object-contain rounded-xl bg-white dark:bg-[#1E1715]"
                onError={(e) => {
                  e.target.src = FALLBACK_IMAGE;
                }}
              />
              <div className="flex flex-col gap-1 min-w-0">
                <strong className="text-xs sm:text-sm text-[#3B2926] dark:text-[#FAF7F2] truncate">{item.name}</strong>
                <span className="text-[11px] sm:text-xs text-[#242120]/70 dark:text-[#D6CCC2]">
                  Quantity: {item.quantity} × ₹{Number(item.price || 0).toFixed(2)}
                </span>
              </div>
              <div className="col-span-2 sm:col-span-1 text-right border-t sm:border-t-0 border-[#EDE3D8] dark:border-[#362B27] pt-2 sm:pt-0">
                <strong className="text-sm text-[#3B2926] dark:text-[#FAF7F2]">
                  ₹{Number(item.itemTotal || item.price * item.quantity).toFixed(2)}
                </strong>
              </div>
            </div>
          ))}
        </div>

        {/* Bill Summary Breakdown */}
        <div className="grid gap-2.5 bg-[#FAF7F2] dark:bg-[#120E0D] border border-[#EDE3D8] dark:border-[#362B27] rounded-2xl p-5 mb-7">
          <div className="flex justify-between text-sm text-[#242120]/75 dark:text-[#D6CCC2]">
            <span>Items Subtotal</span>
            <span className="text-[#3B2926] dark:text-[#FAF7F2] font-semibold">
              ₹{Number(order?.subtotal || 0).toFixed(2)}
            </span>
          </div>
          <div className="flex justify-between text-sm text-emerald-700 dark:text-emerald-400">
            <span>Discount Applied</span>
            <span className="font-bold">-₹{Number(order?.discount || 0).toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm text-[#242120]/75 dark:text-[#D6CCC2]">
            <span>Delivery Fee</span>
            <span className={`font-semibold ${Number(order?.deliveryFee || 0) === 0 ? "text-emerald-700 dark:text-emerald-400" : "text-[#3B2926] dark:text-[#FAF7F2]"}`}>
              {Number(order?.deliveryFee || 0) === 0 ? "FREE" : `₹${Number(order?.deliveryFee || 0).toFixed(2)}`}
            </span>
          </div>
          <div className="h-px bg-[#EDE3D8] dark:bg-[#362B27] my-1" />
          <div className="flex justify-between text-lg font-bold text-[#3B2926] dark:text-[#FAF7F2]">
            <span>Grand Total</span>
            <strong className="font-serif text-[#3B2926] dark:text-[#D9A6A0]">₹{Number(order?.total || 0).toFixed(2)}</strong>
          </div>
        </div>

        {showReturnForm && canReturn && (
          <form
            onSubmit={handleSubmitReturn}
            className="mb-7 rounded-2xl border border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2] dark:bg-[#120E0D] p-5 space-y-3"
          >
            <h4 className="font-serif text-base font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
              Request Return & Refund
            </h4>
            <select
              value={returnReason}
              onChange={(e) => setReturnReason(e.target.value)}
              className="w-full h-10 rounded-xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] px-3 text-xs text-[#242120] dark:text-[#FAF7F2]"
            >
              <option value="Product damaged/unsatisfactory">Product damaged or seal broken</option>
              <option value="Wrong shade or item received">Wrong shade or item received</option>
              <option value="Quality issue">Quality or texture issue</option>
            </select>
            <textarea
              rows={2}
              placeholder="Optional comments for our concierge..."
              value={returnComments}
              onChange={(e) => setReturnComments(e.target.value)}
              className="w-full rounded-xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] p-3 text-xs text-[#242120] dark:text-[#FAF7F2]"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={requestingReturn}
                className="px-5 py-2 rounded-full bg-[#3B2926] dark:bg-[#D9A6A0] text-[#FAF7F2] dark:text-[#120E0D] text-xs font-bold uppercase tracking-wider"
              >
                {requestingReturn ? "Submitting..." : "Submit Return Request"}
              </button>
              <button
                type="button"
                onClick={() => setShowReturnForm(false)}
                className="px-4 py-2 rounded-full border border-[#EDE3D8] dark:border-[#362B27] text-xs font-bold"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Actions Bar */}
        <div className="flex flex-wrap items-center gap-3">
          {canCancel && (
            <button
              type="button"
              className="rounded-full px-6 py-3 font-bold bg-rose-600 hover:bg-rose-700 text-white text-xs uppercase tracking-wider transition disabled:opacity-60"
              onClick={handleCancelOrder}
              disabled={canceling}
            >
              {canceling ? "Cancelling..." : "Cancel Order"}
            </button>
          )}
          {canReturn && !showReturnForm && (
            <button
              type="button"
              className="rounded-full px-6 py-3 font-bold border border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2] dark:bg-[#120E0D] text-[#3B2926] dark:text-[#FAF7F2] text-xs uppercase tracking-wider hover:opacity-85 transition"
              onClick={() => setShowReturnForm(true)}
            >
              Request Return
            </button>
          )}
          <button
            type="button"
            className="border border-[#EDE3D8] dark:border-[#362B27] rounded-full px-6 py-3 font-bold bg-[#FAF7F2] dark:bg-[#120E0D] text-[#3B2926] dark:text-[#FAF7F2] text-xs uppercase tracking-wider hover:opacity-85 transition"
            onClick={() => navigate("/orders")}
          >
            Back to Orders
          </button>
          <button
            type="button"
            className="rounded-full px-6 py-3 font-bold bg-[#3B2926] dark:bg-[#D9A6A0] text-[#FAF7F2] dark:text-[#120E0D] text-xs uppercase tracking-wider hover:opacity-90 transition"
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
