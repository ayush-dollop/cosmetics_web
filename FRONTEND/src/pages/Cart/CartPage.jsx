import { useState, useEffect, useMemo } from "react";
import { useNavigate, Link } from "react-router-dom";
import { FiTag, FiX, FiShield, FiGift } from "react-icons/fi";
import { useAuth } from "../../context/useAuth.js";
import { getCart, removeFromCart, updateQuantity } from "../../services/cartService.js";
import couponService from "../../services/couponService.js";
import { useToast } from "../../components/common/Toast/useToast.js";
import CartSkeleton from "../../components/common/Skeleton/CartSkeleton.jsx";
import { FALLBACK_IMAGE, resolveImage } from "../../utils/resolveImage.js";

const FREE_DELIVERY_THRESHOLD = 1499;
const STANDARD_DELIVERY_FEE = 99;

const FALLBACK_COUPONS = [
  {
    code: "FIRST10",
    discountValue: 10,
    minOrderAmount: 0,
    discountType: "percentage",
    maxDiscountAmount: 500,
    description: "10% welcome privilege on your first beauty ritual",
  },
  {
    code: "SAVE10",
    discountValue: 10,
    minOrderAmount: 499,
    discountType: "percentage",
    maxDiscountAmount: 750,
    description: "10% off on orders above ₹499",
  },
  {
    code: "SAVE20",
    discountValue: 20,
    minOrderAmount: 1499,
    discountType: "percentage",
    maxDiscountAmount: 1200,
    description: "20% off on orders above ₹1,499",
  },
  {
    code: "FLAT50",
    discountValue: 50,
    minOrderAmount: 200,
    discountType: "fixed",
    maxDiscountAmount: null,
    description: "Flat ₹50 privilege discount on orders above ₹200",
  },
];

const computeCouponDiscount = (coupon, subtotal) => {
  if (!coupon || subtotal <= 0) return 0;
  let value =
    coupon.discountType === "fixed"
      ? Number(coupon.discountValue || 0)
      : (subtotal * Number(coupon.discountValue || 0)) / 100;
  if (coupon.maxDiscountAmount && value > coupon.maxDiscountAmount) {
    value = coupon.maxDiscountAmount;
  }
  return Math.min(subtotal, Math.round(value * 100) / 100);
};

export default function CartPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const toast = useToast();

  const [bagItems, setBagItems] = useState([]);
  const [availableCoupons, setAvailableCoupons] = useState(FALLBACK_COUPONS);
  const [loading, setLoading] = useState(true);
  const [cartError, setCartError] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [showCouponInput, setShowCouponInput] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setCartError("");

    Promise.all([
      getCart(),
      couponService.getActiveCoupons().catch(() => null),
    ])
      .then(([items, couponsRes]) => {
        if (!active) return;
        setBagItems(items || []);
        const list = couponsRes?.data;
        if (Array.isArray(list) && list.length > 0) {
          setAvailableCoupons(list);
        }
      })
      .catch((error) => {
        if (active) setCartError(error.message || "Unable to load your vanity bag.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const subtotal = useMemo(
    () =>
      bagItems.reduce(
        (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0),
        0,
      ),
    [bagItems],
  );

  // Drop applied coupon automatically if cart drops below minOrderAmount
  useEffect(() => {
    if (appliedCoupon && subtotal < Number(appliedCoupon.minOrderAmount || 0)) {
      setAppliedCoupon(null);
      sessionStorage.removeItem("checkoutCouponCode");
    }
  }, [subtotal, appliedCoupon]);

  const changeQuantity = async (id, change) => {
    const item = bagItems.find((entry) => entry.id === id);
    if (!item) return;

    const maxQty = Math.min(10, Number(item.stock || 10));
    const newQuantity = Math.max(1, Math.min(maxQty, item.quantity + change));
    if (newQuantity === item.quantity) return;

    const previousBag = [...bagItems];

    setBagItems((prev) =>
      prev.map((entry) =>
        entry.id === id ? { ...entry, quantity: newQuantity } : entry,
      ),
    );

    try {
      const serverBag = await updateQuantity(id, newQuantity);
      setBagItems(serverBag);
      setCartError("");
    } catch (error) {
      setBagItems(previousBag);
      setCartError(error.message || "Unable to update quantity.");
      toast.error("Failed to update quantity. Restored.");
    }
  };

  const removeFromBag = async (id) => {
    const previousBag = [...bagItems];
    setBagItems((prev) => prev.filter((entry) => entry.id !== id));
    toast.info("Product removed from your vanity bag.");

    try {
      const serverBag = await removeFromCart(id);
      setBagItems(serverBag);
      setCartError("");
    } catch (error) {
      setBagItems(previousBag);
      setCartError(error.message || "Unable to remove this product.");
      toast.error("Failed to remove product. Restored.");
    }
  };

  const applySelectedCoupon = async (rawCode) => {
    const code = String(rawCode || couponCode).trim().toUpperCase();
    if (!code) {
      toast.error("Please enter a privilege code.");
      return;
    }

    if (isAuthenticated) {
      try {
        const res = await couponService.validateCoupon(code, subtotal);
        const validated = res?.data;
        if (validated) {
          setAppliedCoupon({
            code: validated.code,
            discountType: validated.discountType,
            discountValue: validated.discountValue,
            discountAmount: validated.discountAmount,
            minOrderAmount: 0,
          });
          sessionStorage.setItem("checkoutCouponCode", validated.code);
          toast.success(`Privilege ${validated.code} applied!`);
          setShowCouponInput(false);
          setCouponCode("");
          return;
        }
      } catch (err) {
        toast.error(err.message || "Invalid or ineligible privilege code.");
        return;
      }
    }

    const coupon = availableCoupons.find((c) => c.code === code);
    if (!coupon) {
      toast.error("Invalid privilege code.");
      return;
    }

    const minOrder = Number(coupon.minOrderAmount || 0);
    if (subtotal < minOrder) {
      toast.error(`Minimum order of ₹${minOrder} required for ${coupon.code}.`);
      return;
    }

    setAppliedCoupon(coupon);
    sessionStorage.setItem("checkoutCouponCode", coupon.code);
    toast.success(`Privilege ${coupon.code} applied!`);
    setShowCouponInput(false);
    setCouponCode("");
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    sessionStorage.removeItem("checkoutCouponCode");
    toast.info("Privilege code removed.");
  };

  const discount = useMemo(() => {
    if (!appliedCoupon) return 0;
    if (typeof appliedCoupon.discountAmount === "number" && appliedCoupon.discountType !== "percentage") {
      return Math.min(subtotal, appliedCoupon.discountAmount);
    }
    return computeCouponDiscount(appliedCoupon, subtotal);
  }, [appliedCoupon, subtotal]);

  const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : STANDARD_DELIVERY_FEE;
  const total = Math.max(0, subtotal - discount + deliveryFee);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] dark:bg-[#120E0D] pt-8 pb-16 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-5 w-40 rounded bg-[#EDE3D8] dark:bg-[#2B221F] mb-6 animate-pulse" />
          <CartSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF7F2] dark:bg-[#120E0D] text-[#242120] dark:text-[#FAF7F2] pt-8 pb-20 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {cartError && (
          <div
            role="alert"
            className="mb-6 rounded-2xl border border-rose-200 dark:border-rose-900/50 bg-rose-50 dark:bg-rose-950/30 p-4 text-xs font-medium text-rose-800 dark:text-rose-200"
          >
            {cartError}
          </div>
        )}

        {/* Editorial Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-[#242120]/60 dark:text-[#D6CCC2]/70 mb-6 uppercase tracking-wider">
          <Link to="/" className="hover:text-[#3B2926] dark:hover:text-[#D9A6A0] transition">Home</Link>
          <span>/</span>
          <span className="font-bold text-[#3B2926] dark:text-[#FAF7F2]">Your Vanity Bag</span>
        </nav>

        {bagItems.length === 0 ? (
          /* Empty Bag State */
          <div className="bg-white dark:bg-[#1E1715] border border-[#EDE3D8] dark:border-[#362B27] rounded-3xl p-12 sm:p-20 text-center max-w-xl mx-auto shadow-xs my-8">
            <div className="w-16 h-16 rounded-full bg-[#FAF7F2] dark:bg-[#2B221F] border border-[#EDE3D8] dark:border-[#362B27] mx-auto flex items-center justify-center text-[#D9A6A0] mb-5">
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#D9A6A0]">
              Vanity Bag
            </span>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
              Your Bag is Empty
            </h2>
            <p className="mt-2 text-xs text-[#242120]/70 dark:text-[#D6CCC2] max-w-sm mx-auto mb-8 font-light leading-relaxed">
              Discover our curated collection of clean skincare formulations, bespoke perfumes, and velvet cosmetics.
            </p>
            <button
              type="button"
              onClick={() => navigate("/products")}
              className="inline-flex items-center justify-center px-8 py-3.5 rounded-full bg-[#3B2926] dark:bg-[#D9A6A0] text-[#FAF7F2] dark:text-[#120E0D] text-xs font-bold uppercase tracking-[0.2em] hover:opacity-90 transition shadow-md hover:shadow-lg"
            >
              Explore Boutique Formulations
            </button>
          </div>
        ) : (
          /* Active Bag Grid */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* ── Left Column: Items List ──────────────────────────── */}
            <div className="lg:col-span-8 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EDE3D8] dark:border-[#362B27]">
                <h1 className="font-serif text-2xl font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
                  Vanity Selection ({bagItems.length}{" "}
                  {bagItems.length === 1 ? "item" : "items"})
                </h1>
                <Link
                  to="/products"
                  className="text-xs font-bold uppercase tracking-wider text-[#D9A6A0] hover:text-[#3B2926] dark:hover:text-[#FAF7F2] transition"
                >
                  + Add More Formulations
                </Link>
              </div>

              <div className="space-y-4">
                {bagItems.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white dark:bg-[#1E1715] border border-[#EDE3D8] dark:border-[#362B27] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row gap-5 items-center justify-between shadow-xs transition hover:border-[#3B2926]/30 dark:hover:border-[#D9A6A0]/40"
                  >
                    {/* Item Image */}
                    <div
                      onClick={() => navigate(`/products/${item.productId || item.id}`)}
                      className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl bg-[#FAF7F2] dark:bg-[#16110F] p-2 flex items-center justify-center shrink-0 overflow-hidden border border-[#EDE3D8]/60 dark:border-[#362B27] cursor-pointer"
                    >
                      <img
                        src={resolveImage(item.image)}
                        alt={item.name || item.title}
                        className="w-full h-full object-contain"
                        onError={(e) => {
                          e.target.src = FALLBACK_IMAGE;
                        }}
                      />
                    </div>

                    {/* Item Details */}
                    <div className="flex-1 text-center sm:text-left min-w-0">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-[#D9A6A0]">
                        {item.brand || "Lumina"}
                      </span>
                      <h3
                        onClick={() => navigate(`/products/${item.productId || item.id}`)}
                        className="font-serif text-base font-semibold text-[#3B2926] dark:text-[#FAF7F2] truncate cursor-pointer hover:text-[#D9A6A0] transition"
                      >
                        {item.name || item.title}
                      </h3>
                      <p className="text-xs text-[#242120]/60 dark:text-[#9E9188] capitalize mt-0.5">
                        {item.category || "Cosmetics"}
                      </p>
                      <p className="text-xs font-bold text-[#3B2926] dark:text-[#EDE3D8] mt-2">
                        ₹{Number(item.price).toFixed(2)}{" "}
                        <span className="font-normal text-[#242120]/50 dark:text-[#9E9188] text-[11px]">each</span>
                      </p>
                    </div>

                    {/* Actions: Stepper & Subtotal */}
                    <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-4">
                      {/* Quantity Stepper */}
                      <div className="flex items-center gap-2 border border-[#EDE3D8] dark:border-[#362B27] rounded-full px-2 py-1 bg-[#FAF7F2] dark:bg-[#120E0D]">
                        <button
                          type="button"
                          onClick={() => changeQuantity(item.id, -1)}
                          disabled={item.quantity === 1}
                          aria-label="Decrease quantity"
                          className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-[#3B2926] dark:text-[#FAF7F2] hover:bg-white dark:hover:bg-[#2B221F] disabled:opacity-30 transition"
                        >
                          −
                        </button>
                        <span className="text-xs font-bold text-[#3B2926] dark:text-[#FAF7F2] w-5 text-center">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => changeQuantity(item.id, 1)}
                          disabled={item.quantity >= Math.min(10, Number(item.stock || 10))}
                          aria-label="Increase quantity"
                          className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-[#3B2926] dark:text-[#FAF7F2] hover:bg-white dark:hover:bg-[#2B221F] disabled:opacity-30 transition"
                        >
                          +
                        </button>
                      </div>

                      {/* Total & Remove */}
                      <div className="text-right">
                        <span className="font-serif text-base font-bold text-[#3B2926] dark:text-[#FAF7F2] block">
                          ₹{(item.price * item.quantity).toFixed(2)}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeFromBag(item.id)}
                          className="text-[10px] uppercase tracking-wider text-rose-600 dark:text-rose-400 hover:text-rose-800 dark:hover:text-rose-300 font-semibold transition"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* ── Right Column: Order Summary ───────────────────────── */}
            <div className="lg:col-span-4 lg:sticky lg:top-28">
              <div className="bg-white dark:bg-[#1E1715] border border-[#EDE3D8] dark:border-[#362B27] rounded-3xl p-6 sm:p-7 shadow-xs">
                <span className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#D9A6A0]">
                  Vanity Totals
                </span>
                <h3 className="font-serif text-2xl font-semibold text-[#3B2926] dark:text-[#FAF7F2] mb-5">
                  Order Summary
                </h3>

                <div className="space-y-3.5 text-xs text-[#242120]/75 dark:text-[#D6CCC2] pb-5 border-b border-[#EDE3D8] dark:border-[#362B27]">
                  <div className="flex justify-between items-center">
                    <span>Subtotal ({bagItems.length} items)</span>
                    <strong className="text-[#3B2926] dark:text-[#FAF7F2]">₹{subtotal.toFixed(2)}</strong>
                  </div>

                  {appliedCoupon && (
                    <div className="flex justify-between items-center text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1.5 rounded-xl border border-emerald-100 dark:border-emerald-800">
                      <span className="flex items-center gap-1.5">
                        Privilege ({appliedCoupon.code})
                        <button
                          type="button"
                          onClick={removeCoupon}
                          className="text-xs text-rose-600 dark:text-rose-400 hover:opacity-80 font-bold p-0.5"
                          aria-label="Remove Privilege"
                        >
                          <FiX />
                        </button>
                      </span>
                      <strong>-₹{discount.toFixed(2)}</strong>
                    </div>
                  )}

                  <div className="flex justify-between items-center">
                    <span>
                      Delivery Ritual
                      {deliveryFee === 0 && (
                        <span className="ml-2 text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full border border-emerald-100 dark:border-emerald-800">
                          Complimentary
                        </span>
                      )}
                    </span>
                    <strong className="text-[#3B2926] dark:text-[#FAF7F2]">
                      {deliveryFee === 0 ? "FREE" : `₹${deliveryFee.toFixed(2)}`}
                    </strong>
                  </div>
                </div>

                {/* Final Total */}
                <div className="flex justify-between items-baseline my-5">
                  <span className="font-serif text-lg font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
                    Estimated Total
                  </span>
                  <span className="font-serif text-2xl font-bold text-[#3B2926] dark:text-[#D9A6A0]">
                    ₹{total.toFixed(2)}
                  </span>
                </div>

                {/* Checkout CTA */}
                <button
                  type="button"
                  disabled={bagItems.length === 0}
                  onClick={() => {
                    if (!isAuthenticated) {
                      navigate("/login", { state: { from: { pathname: "/checkout" } } });
                      return;
                    }
                    navigate("/checkout", {
                      state: { couponCode: appliedCoupon?.code || "" },
                    });
                  }}
                  className="w-full h-12 rounded-full bg-[#3B2926] dark:bg-[#D9A6A0] text-[#FAF7F2] dark:text-[#120E0D] text-xs font-bold uppercase tracking-[0.2em] shadow-md hover:opacity-95 hover:shadow-lg transition-all active:scale-[0.99] flex items-center justify-center gap-2 mb-4"
                >
                  <span>Proceed to Checkout</span>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </button>

                {/* Privilege / Coupon Drawer */}
                <div className="pt-4 border-t border-[#EDE3D8] dark:border-[#362B27]">
                  {!showCouponInput ? (
                    <button
                      type="button"
                      onClick={() => setShowCouponInput(true)}
                      className="w-full py-2.5 px-3 rounded-xl border border-dashed border-[#EDE3D8] dark:border-[#362B27] text-xs font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2] hover:bg-[#FAF7F2] dark:hover:bg-[#2B221F] transition flex items-center justify-center gap-2"
                    >
                      <span className="flex items-center gap-1.5"><FiTag className="text-xs" /> Apply Privilege Code</span>
                    </button>
                  ) : (
                    <div className="space-y-2">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="e.g. FIRST10"
                          value={couponCode}
                          onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                          onKeyDown={(e) => e.key === "Enter" && applySelectedCoupon(couponCode)}
                          className="h-10 flex-1 rounded-xl border border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2] dark:bg-[#120E0D] px-3 text-xs uppercase font-bold tracking-wider text-[#242120] dark:text-[#FAF7F2] outline-none focus:border-[#3B2926] dark:focus:border-[#D9A6A0]"
                        />
                        <button
                          type="button"
                          onClick={() => applySelectedCoupon(couponCode)}
                          className="px-4 h-10 rounded-xl bg-[#3B2926] dark:bg-[#D9A6A0] text-[#FAF7F2] dark:text-[#120E0D] text-xs font-bold uppercase tracking-wider hover:opacity-90"
                        >
                          Apply
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setShowCouponInput(false);
                            setCouponCode("");
                          }}
                          className="px-2.5 h-10 rounded-xl border border-[#EDE3D8] dark:border-[#362B27] text-xs hover:bg-[#FAF7F2] dark:hover:bg-[#2B221F] flex items-center justify-center"
                          aria-label="Cancel"
                        >
                          <FiX className="text-xs" />
                        </button>
                      </div>

                      {/* Available Codes */}
                      <div className="space-y-1.5 pt-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#242120]/60 dark:text-[#9E9188] block">
                          Available Privileges:
                        </span>
                        {availableCoupons.slice(0, 4).map((c) => (
                          <div
                            key={c.code}
                            className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-[#FAF7F2] dark:bg-[#120E0D] border border-[#EDE3D8] dark:border-[#362B27] text-[11px]"
                          >
                            <div className="min-w-0">
                              <strong className="text-[#3B2926] dark:text-[#D9A6A0] font-mono">{c.code}</strong>
                              <p className="text-[10px] text-[#242120]/70 dark:text-[#D6CCC2] truncate">{c.description}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => applySelectedCoupon(c.code)}
                              className="shrink-0 px-2.5 py-1 rounded bg-[#3B2926] dark:bg-[#D9A6A0] text-[#FAF7F2] dark:text-[#120E0D] text-[10px] font-bold uppercase hover:opacity-90"
                            >
                              Apply
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Trust Badges */}
                <div className="mt-6 pt-5 border-t border-[#EDE3D8] dark:border-[#362B27] space-y-2 text-[11px] text-[#242120]/70 dark:text-[#D6CCC2]">
                  <div className="flex items-center gap-2">
                    <FiGift className="text-emerald-700 dark:text-emerald-400 text-xs shrink-0" />
                    <span>Complimentary signature gift wrapping included</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FiShield className="text-emerald-700 dark:text-emerald-400 text-xs shrink-0" />
                    <span>256-Bit SSL Encrypted checkout</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
