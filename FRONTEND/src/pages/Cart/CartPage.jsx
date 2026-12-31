import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { FiTag, FiX, FiCheck, FiShield, FiGift } from "react-icons/fi";
import { useAuth } from "../../context/useAuth.js";
import { getCart, removeFromCart, updateQuantity } from "../../services/cartService.js";
import { useToast } from "../../components/common/Toast/useToast.js";
import CartSkeleton from "../../components/common/Skeleton/CartSkeleton.jsx";
import { FALLBACK_IMAGE } from "../../utils/resolveImage.js";

const AVAILABLE_COUPONS = [
  {
    code: "SAVE10",
    discount: 10,
    minOrder: 50,
    type: "percent",
    description: "10% off on vanity orders above ₹50",
  },
  {
    code: "SAVE20",
    discount: 20,
    minOrder: 100,
    type: "percent",
    description: "20% off on orders above ₹100",
  },
  {
    code: "FLAT50",
    discount: 50,
    minOrder: 200,
    type: "flat",
    description: "Flat ₹50 privilege discount on orders above ₹200",
  },
  {
    code: "FIRST25",
    discount: 25,
    minOrder: 0,
    type: "percent",
    description: "25% welcome privilege for your first ritual",
  },
];

export default function CartPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const toast = useToast();

  const [bagItems, setBagItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cartError, setCartError] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [showCouponInput, setShowCouponInput] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setCartError("");

    getCart()
      .then((items) => {
        if (active) setBagItems(items || []);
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

  const changeQuantity = async (id, change) => {
    const item = bagItems.find((entry) => entry.id === id);
    if (!item) return;

    const newQuantity = Math.max(1, Math.min(10, item.quantity + change));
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

  const applyCoupon = () => {
    const coupon = AVAILABLE_COUPONS.find(
      (c) => c.code === couponCode.toUpperCase(),
    );

    if (!coupon) {
      toast.error("Invalid privilege code.");
      return;
    }

    if (subtotal < coupon.minOrder) {
      toast.error(`Minimum order of ₹${coupon.minOrder} required for this privilege.`);
      return;
    }

    setAppliedCoupon(coupon);
    toast.success(`Privilege ${coupon.code} applied!`);
    setShowCouponInput(false);
    setCouponCode("");
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    toast.info("Privilege code removed.");
  };

  const subtotal = bagItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const discount = appliedCoupon
    ? appliedCoupon.type === "flat"
      ? appliedCoupon.discount
      : (subtotal * appliedCoupon.discount) / 100
    : 0;
  const deliveryFee = subtotal > 100 ? 0 : 5;
  const total = subtotal - discount + deliveryFee;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] pt-28 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-5 w-40 rounded bg-[#EDE3D8] mb-6 animate-pulse" />
          <CartSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#242120] pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {cartError && (
          <div
            role="alert"
            className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs font-medium text-rose-800"
          >
            {cartError}
          </div>
        )}

        {/* Editorial Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-[#242120]/60 mb-6 uppercase tracking-wider">
          <Link to="/" className="hover:text-[#3B2926] transition">Home</Link>
          <span>/</span>
          <span className="font-bold text-[#3B2926]">Your Vanity Bag</span>
        </nav>

        {bagItems.length === 0 ? (
          /* Empty Bag State */
          <div className="bg-white border border-[#EDE3D8] rounded-3xl p-16 sm:p-20 text-center max-w-xl mx-auto shadow-xs my-8">
            <div className="w-16 h-16 rounded-full bg-[#FAF7F2] border border-[#EDE3D8] mx-auto flex items-center justify-center text-[#D9A6A0] mb-5">
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#D9A6A0]">
              Vanity Bag
            </span>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-[#3B2926]">
              Your Bag is Empty
            </h2>
            <p className="mt-2 text-xs text-[#242120]/70 max-w-sm mx-auto mb-8 font-light leading-relaxed">
              Discover our curated collection of clean skincare formulations, bespoke perfumes, and velvet cosmetics.
            </p>
            <button
              type="button"
              onClick={() => navigate("/products")}
              className="inline-flex items-center justify-center px-8 py-3.5 rounded-full bg-[#3B2926] text-[#FAF7F2] text-xs font-bold uppercase tracking-[0.2em] hover:bg-[#242120] transition shadow-md hover:shadow-lg"
            >
              Explore Boutique Formulations
            </button>
          </div>
        ) : (
          /* Active Bag Grid */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* ── Left Column: Items List ──────────────────────────── */}
            <div className="lg:col-span-8 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#EDE3D8]">
                <h1 className="font-serif text-2xl font-semibold text-[#3B2926]">
                  Vanity Selection ({bagItems.length}{" "}
                  {bagItems.length === 1 ? "item" : "items"})
                </h1>
                <Link
                  to="/products"
                  className="text-xs font-bold uppercase tracking-wider text-[#D9A6A0] hover:text-[#3B2926] transition"
                >
                  + Add More Formulations
                </Link>
              </div>

              <div className="space-y-4">
                {bagItems.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white border border-[#EDE3D8] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row gap-5 items-center justify-between shadow-xs transition hover:border-[#3B2926]/30"
                  >
                    {/* Item Image */}
                    <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl bg-[#FAF7F2] p-2 flex items-center justify-center shrink-0 overflow-hidden border border-[#EDE3D8]/60">
                      <img
                        src={item.image}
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
                      <h3 className="font-serif text-base font-semibold text-[#3B2926] truncate">
                        {item.name || item.title}
                      </h3>
                      <p className="text-xs text-[#242120]/60 capitalize mt-0.5">
                        {item.category || "Cosmetics"}
                      </p>
                      <p className="text-xs font-bold text-[#3B2926] mt-2">
                        ₹{Number(item.price).toFixed(2)}{" "}
                        <span className="font-normal text-[#242120]/50 text-[11px]">each</span>
                      </p>
                    </div>

                    {/* Actions: Stepper & Subtotal */}
                    <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-4">
                      {/* Quantity Stepper */}
                      <div className="flex items-center gap-2 border border-[#EDE3D8] rounded-full px-2 py-1 bg-[#FAF7F2]">
                        <button
                          type="button"
                          onClick={() => changeQuantity(item.id, -1)}
                          disabled={item.quantity === 1}
                          className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-[#3B2926] hover:bg-white disabled:opacity-30 transition"
                        >
                          −
                        </button>
                        <span className="text-xs font-bold text-[#3B2926] w-5 text-center">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => changeQuantity(item.id, 1)}
                          disabled={item.quantity >= Math.min(10, Number(item.stock || 10))}
                          className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-[#3B2926] hover:bg-white disabled:opacity-30 transition"
                        >
                          +
                        </button>
                      </div>

                      {/* Total & Remove */}
                      <div className="text-right">
                        <span className="font-serif text-base font-bold text-[#3B2926] block">
                          ₹{(item.price * item.quantity).toFixed(2)}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeFromBag(item.id)}
                          className="text-[10px] uppercase tracking-wider text-rose-600 hover:text-rose-800 font-semibold transition"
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
            <div className="lg:col-span-4 sticky top-28">
              <div className="bg-white border border-[#EDE3D8] rounded-3xl p-6 sm:p-7 shadow-xs">
                <span className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#D9A6A0]">
                  Vanity Totals
                </span>
                <h3 className="font-serif text-2xl font-semibold text-[#3B2926] mb-5">
                  Order Summary
                </h3>

                <div className="space-y-3.5 text-xs text-[#242120]/75 pb-5 border-b border-[#EDE3D8]">
                  <div className="flex justify-between items-center">
                    <span>Subtotal ({bagItems.length} items)</span>
                    <strong className="text-[#3B2926]">₹{subtotal.toFixed(2)}</strong>
                  </div>

                  {appliedCoupon && (
                    <div className="flex justify-between items-center text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-100">
                      <span className="flex items-center gap-1.5">
                        Privilege ({appliedCoupon.code})
                        <button
                          type="button"
                          onClick={removeCoupon}
                          className="text-xs text-rose-600 hover:text-rose-800 font-bold p-0.5"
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
                        <span className="ml-2 text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                          Complimentary
                        </span>
                      )}
                    </span>
                    <strong className="text-[#3B2926]">
                      {deliveryFee === 0 ? "FREE" : `₹${deliveryFee.toFixed(2)}`}
                    </strong>
                  </div>
                </div>

                {/* Final Total */}
                <div className="flex justify-between items-baseline my-5">
                  <span className="font-serif text-lg font-semibold text-[#3B2926]">
                    Estimated Total
                  </span>
                  <span className="font-serif text-2xl font-bold text-[#3B2926]">
                    ₹{total.toFixed(2)}
                  </span>
                </div>

                {/* Checkout CTA */}
                <button
                  type="button"
                  disabled={bagItems.length === 0}
                  onClick={() => {
                    if (!isAuthenticated) {
                      navigate("/login");
                      return;
                    }
                    navigate("/checkout");
                  }}
                  className="w-full h-12 rounded-full bg-[#3B2926] text-[#FAF7F2] text-xs font-bold uppercase tracking-[0.2em] shadow-md hover:bg-[#242120] hover:shadow-lg transition-all active:scale-[0.99] flex items-center justify-center gap-2 mb-4"
                >
                  <span>Proceed to Checkout</span>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </button>

                {/* Privilege / Coupon Drawer */}
                <div className="pt-4 border-t border-[#EDE3D8]">
                  {!showCouponInput ? (
                    <button
                      type="button"
                      onClick={() => setShowCouponInput(true)}
                      className="w-full py-2.5 px-3 rounded-xl border border-dashed border-[#EDE3D8] text-xs font-bold uppercase tracking-wider text-[#3B2926] hover:bg-[#FAF7F2] hover:border-[#3B2926]/40 transition flex items-center justify-center gap-2"
                    >
                      <span className="flex items-center gap-1.5"><FiTag className="text-xs" /> Apply Privilege Code</span>
                    </button>
                  ) : (
                    <div className="space-y-2">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="e.g. FIRST25"
                          value={couponCode}
                          onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                          onKeyDown={(e) => e.key === "Enter" && applyCoupon()}
                          className="h-10 flex-1 rounded-xl border border-[#EDE3D8] bg-[#FAF7F2] px-3 text-xs uppercase font-bold tracking-wider outline-none focus:border-[#3B2926] focus:bg-white"
                        />
                        <button
                          type="button"
                          onClick={applyCoupon}
                          className="px-4 h-10 rounded-xl bg-[#3B2926] text-[#FAF7F2] text-xs font-bold uppercase tracking-wider hover:bg-[#242120]"
                        >
                          Apply
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setShowCouponInput(false);
                            setCouponCode("");
                          }}
                          className="px-2.5 h-10 rounded-xl border border-[#EDE3D8] text-xs hover:bg-[#FAF7F2] flex items-center justify-center"
                          aria-label="Cancel"
                        >
                          <FiX className="text-xs" />
                        </button>
                      </div>

                      {/* Available Codes */}
                      <div className="space-y-1.5 pt-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#242120]/60 block">
                          Available Privileges:
                        </span>
                        {AVAILABLE_COUPONS.map((c) => (
                          <div
                            key={c.code}
                            className="flex items-center justify-between p-2 rounded-lg bg-[#FAF7F2] border border-[#EDE3D8] text-[11px]"
                          >
                            <div>
                              <strong className="text-[#3B2926] font-mono">{c.code}</strong>
                              <p className="text-[10px] text-[#242120]/70">{c.description}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setAppliedCoupon(c);
                                setShowCouponInput(false);
                                toast.success(`Privilege ${c.code} applied!`);
                              }}
                              className="px-2.5 py-1 rounded bg-[#3B2926] text-[#FAF7F2] text-[10px] font-bold uppercase hover:bg-[#242120]"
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
                <div className="mt-6 pt-5 border-t border-[#EDE3D8] space-y-2 text-[11px] text-[#242120]/70">
                  <div className="flex items-center gap-2">
                    <FiGift className="text-emerald-700 text-xs shrink-0" />
                    <span>Complimentary signature gift wrapping included</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FiShield className="text-emerald-700 text-xs shrink-0" />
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
