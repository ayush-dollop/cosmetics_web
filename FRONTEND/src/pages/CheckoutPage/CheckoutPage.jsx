import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  FiMapPin,
  FiCreditCard,
  FiLock,
  FiCheck,
  FiRefreshCw,
  FiTag,
  FiAlertCircle,
  FiTruck,
  FiShield,
} from "react-icons/fi";
import AnimatedOrderButton from "../../components/common/OrderButton/AnimatedOrderButton.jsx";
import { useAuth } from "../../context/useAuth.js";
// TODO: Uncomment when integrating Razorpay gateway:
// import { post } from "../../services/api";
import orderService from "../../services/orderService.js";
import couponService from "../../services/couponService.js";
import { clearCart, getCart } from "../../services/cartService.js";
import { useToast } from "../../components/common/Toast/useToast.js";
import CustomSelect from "../../components/common/CustomSelect/CustomSelect.jsx";
import { FALLBACK_IMAGE, resolveImage } from "../../utils/resolveImage.js";

const FREE_DELIVERY_THRESHOLD = 1499;
const STANDARD_DELIVERY_FEE = 99;

const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu & Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
];

const FALLBACK_COUPONS = [
  { code: "FIRST10", discountValue: 10, minOrderAmount: 0, discountType: "percentage", maxDiscountAmount: 500 },
  { code: "SAVE10", discountValue: 10, minOrderAmount: 499, discountType: "percentage", maxDiscountAmount: 750 },
  { code: "SAVE20", discountValue: 20, minOrderAmount: 1499, discountType: "percentage", maxDiscountAmount: 1200 },
  { code: "FLAT50", discountValue: 50, minOrderAmount: 200, discountType: "fixed", maxDiscountAmount: null },
];

const getCartProductId = (item) => item?.productId || item?._id || item?.id;
const isValidMongoId = (value) => /^[0-9a-fA-F]{24}$/.test(String(value || ""));

const CheckoutPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, updateUser } = useAuth();
  const toast = useToast();

  const [cartItems, setCartItems] = useState([]);
  const [availableCoupons, setAvailableCoupons] = useState(FALLBACK_COUPONS);
  const [loadingCart, setLoadingCart] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [orderPhase, setOrderPhase] = useState("idle");
  const [error, setError] = useState("");
  const idempotencyKeyRef = useRef("");

  // Delivery Address State
  const [address, setAddress] = useState({
    fullName: "",
    phone: "",
    street: "",
    city: "",
    state: "Delhi",
    postalCode: "",
    landmark: "",
  });
  const [saveAddress, setSaveAddress] = useState(true);

  // Payment method state
  const [paymentMethod, setPaymentMethod] = useState("cod");

  // Coupon state
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  // Inline address field errors
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    let active = true;
    setLoadingCart(true);

    Promise.all([
      getCart(),
      couponService.getActiveCoupons().catch(() => null),
    ])
      .then(([items, couponsRes]) => {
        if (!active) return;
        setCartItems(items || []);
        const list = couponsRes?.data;
        if (Array.isArray(list) && list.length > 0) {
          setAvailableCoupons(list);
        }
      })
      .catch((cartError) => {
        if (active) setError(cartError.message || "Unable to load your cart.");
      })
      .finally(() => {
        if (active) setLoadingCart(false);
      });

    return () => {
      active = false;
    };
  }, [isAuthenticated, navigate]);

  // Pre-fill address from user profile or saved shipping address
  useEffect(() => {
    if (user) {
      const saved = user.shippingAddress || {};
      setAddress((prev) => ({
        fullName: prev.fullName || saved.fullName || user.name || "",
        phone: prev.phone || saved.phone || user.phone || "",
        street: prev.street || saved.street || "",
        city: prev.city || saved.city || "",
        state: prev.state || saved.state || "Delhi",
        postalCode: prev.postalCode || saved.postalCode || "",
        landmark: prev.landmark || "",
      }));
    }
  }, [user]);

  const subtotal = useMemo(
    () =>
      cartItems.reduce(
        (sum, item) =>
          sum + Number(item.price || 0) * Number(item.quantity || 0),
        0,
      ),
    [cartItems],
  );

  // Restore coupon applied in CartPage if valid for current subtotal
  useEffect(() => {
    const carriedCode =
      location.state?.couponCode || sessionStorage.getItem("checkoutCouponCode") || "";
    if (!carriedCode || appliedCoupon || subtotal <= 0) return;

    couponService
      .validateCoupon(carriedCode, subtotal)
      .then((res) => {
        if (res?.data) {
          setAppliedCoupon(res.data);
        }
      })
      .catch(() => {
        sessionStorage.removeItem("checkoutCouponCode");
      });
  }, [location.state, subtotal, appliedCoupon]);

  const discount = useMemo(() => {
    if (!appliedCoupon || subtotal <= 0) return 0;
    if (typeof appliedCoupon.discountAmount === "number") {
      return Math.min(subtotal, appliedCoupon.discountAmount);
    }
    let val =
      appliedCoupon.discountType === "fixed"
        ? Number(appliedCoupon.discountValue || 0)
        : (subtotal * Number(appliedCoupon.discountValue || 0)) / 100;
    if (appliedCoupon.maxDiscountAmount && val > appliedCoupon.maxDiscountAmount) {
      val = appliedCoupon.maxDiscountAmount;
    }
    return Math.min(subtotal, Math.round(val * 100) / 100);
  }, [appliedCoupon, subtotal]);

  const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : STANDARD_DELIVERY_FEE;
  const total = Math.max(0, subtotal - discount + deliveryFee);
  const amountToFreeDelivery = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);

  const handleInputChange = (field, value) => {
    setAddress((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const validateAddressForm = () => {
    const errors = {};
    if (!address.fullName.trim()) {
      errors.fullName = "Please enter the recipient's full name.";
    }

    const cleanPhone = address.phone.replace(/\D/g, "");
    if (!address.phone.trim() || cleanPhone.length < 10) {
      errors.phone = "Enter a valid 10-digit mobile number.";
    }

    if (!address.street.trim()) {
      errors.street = "Please enter flat, house no., building, or street.";
    }

    if (!address.city.trim()) {
      errors.city = "Please enter your city/district.";
    }

    if (!address.state.trim()) {
      errors.state = "Please select your state.";
    }

    const cleanPostal = address.postalCode.replace(/\s+/g, "");
    if (!cleanPostal || cleanPostal.length < 5) {
      errors.postalCode = "Enter a valid 6-digit PIN code.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCouponApply = async (overrideCode) => {
    const code = String(overrideCode ?? couponCode).trim().toUpperCase();
    if (!code) {
      toast.error("Please enter a coupon code.");
      return;
    }

    try {
      const res = await couponService.validateCoupon(code, subtotal);
      const validated = res?.data;
      if (validated) {
        setAppliedCoupon(validated);
        sessionStorage.setItem("checkoutCouponCode", validated.code);
        setError("");
        setCouponCode("");
        toast.success(`Coupon ${validated.code} applied! Saved ₹${Number(validated.discountAmount).toFixed(2)}`);
      }
    } catch (err) {
      toast.error(err.message || "Invalid or ineligible coupon code.");
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    sessionStorage.removeItem("checkoutCouponCode");
    toast.info("Coupon removed.");
  };

  const handlePlaceOrder = async () => {
    if (!cartItems.length) {
      setError("Your cart is empty. Add products to proceed.");
      return;
    }

    if (!validateAddressForm()) {
      toast.error("Please complete all required delivery address fields.");
      const firstErrorElement = document.querySelector(".address-input-error");
      if (firstErrorElement) {
        firstErrorElement.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }

    const invalidItem = cartItems.find(
      (item) => !isValidMongoId(getCartProductId(item)),
    );

    if (invalidItem) {
      setError(
        "Your cart contains an old item format. Please remove it and re-add to cart.",
      );
      return;
    }

    setPlacingOrder(true);
    setOrderPhase("processing");
    setError("");

    try {
      const fullStreet = address.landmark
        ? `${address.street.trim()} (Landmark: ${address.landmark.trim()})`
        : address.street.trim();

      const shippingPayload = {
        fullName: address.fullName.trim(),
        phone: address.phone.trim(),
        street: fullStreet,
        city: address.city.trim(),
        state: address.state.trim(),
        postalCode: address.postalCode.trim(),
        country: "India",
      };

      const payload = {
        items: cartItems.map((item) => ({
          productId: getCartProductId(item),
          quantity: Number(item.quantity || 1),
        })),
        couponCode: appliedCoupon?.code || "",
        shippingAddress: shippingPayload,
        paymentMethod,
        saveAddress,
      };

      if (!idempotencyKeyRef.current) {
        idempotencyKeyRef.current =
          typeof crypto !== "undefined" && crypto.randomUUID
            ? crypto.randomUUID()
            : `order-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      }

      const minAnimPromise = new Promise((resolve) => setTimeout(resolve, 2850));

      const [response] = await Promise.all([
        orderService.createOrder(payload, idempotencyKeyRef.current),
        minAnimPromise,
      ]);
      const order = response?.data || response;

      if (saveAddress && user) {
        updateUser({ ...user, shippingAddress: shippingPayload });
      }

      /*
       * TODO: Online Payment Gateway (Razorpay) integration — commented until Razorpay keys are configured.
       * Step 1: Create Razorpay order via POST /payments/create-order
       * Step 2: Open window.Razorpay checkout popup
       * Step 3: In handler, call POST /payments/verify with razorpay_payment_id, razorpay_order_id & razorpay_signature
       *
      if (paymentMethod === "online" && order?._id) {
        try {
          await post("/payments/verify", {
            orderId: order._id,
            razorpayPaymentId: `pay_lumina_${Date.now()}`,
          });
          order = { ...order, paymentStatus: "paid", status: "confirmed" };
        } catch (payErr) {
          console.warn("Online payment verification notice:", payErr.message);
        }
      }
      */

      sessionStorage.removeItem("checkoutCouponCode");
      try {
        await clearCart();
      } catch (cartError) {
        console.warn("Failed to clear cart:", cartError.message);
      }

      if (response?.confirmationEmailSent) {
        toast.success("Order placed successfully! A confirmation email has been sent.");
      } else {
        toast.success("Order placed successfully!");
      }

      setOrderPhase("confirmed");
      await new Promise((resolve) => setTimeout(resolve, 750));

      navigate("/order-confirmation", {
        state: {
          order,
          confirmationEmailSent: response?.confirmationEmailSent === true,
        },
      });
    } catch (err) {
      setOrderPhase("idle");
      setError(err.message || "Unable to place order. Please check your information and try again.");
      toast.error(err.message || "Order placement failed.");
    } finally {
      setPlacingOrder(false);
    }
  };

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-[#FAF7F2] dark:bg-[#120E0D] text-[#242120] dark:text-[#FAF7F2] pt-8 pb-16 transition-colors">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        {/* Visual Stepper */}
        <div className="flex items-center justify-center gap-3 sm:gap-4 mb-8 p-4 bg-white dark:bg-[#1E1715] border border-[#EDE3D8] dark:border-[#362B27] rounded-2xl shadow-2xs animate-[fadeInUp_0.35s_ease-out]">
          <div className="flex items-center gap-2 text-[#242120]/70 dark:text-[#D6CCC2]">
            <span className="w-6 h-6 rounded-full bg-emerald-600 text-white grid place-items-center text-xs">
              <FiCheck className="stroke-[3]" />
            </span>
            <span className="text-xs sm:text-sm font-semibold">Bag</span>
          </div>
          <div className="w-6 sm:w-10 h-0.5 bg-emerald-600" />
          <div className="flex items-center gap-2 text-[#3B2926] dark:text-[#FAF7F2]">
            <span className="w-6 h-6 rounded-full bg-[#3B2926] dark:bg-[#D9A6A0] text-[#FAF7F2] dark:text-[#120E0D] grid place-items-center text-xs font-bold">
              2
            </span>
            <span className="text-xs sm:text-sm font-bold">Address & Payment</span>
          </div>
          <div className="w-6 sm:w-10 h-0.5 bg-[#EDE3D8] dark:bg-[#362B27]" />
          <div className="flex items-center gap-2 text-[#242120]/50 dark:text-[#9E9188]">
            <span className="w-6 h-6 rounded-full bg-[#EDE3D8] dark:bg-[#2B221F] text-[#3B2926] dark:text-[#D6CCC2] grid place-items-center text-xs font-bold">
              3
            </span>
            <span className="text-xs sm:text-sm font-medium">Confirmation</span>
          </div>
        </div>

        <div className="grid gap-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#D9A6A0] mb-1.5">
              Fast & Secure Vanity Checkout
            </p>
            <h1 className="font-serif text-3xl font-semibold text-[#3B2926] dark:text-[#FAF7F2] tracking-tight m-0">
              Delivery & Payment Ritual
            </h1>
          </div>

          {error && (
            <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 text-rose-700 dark:text-rose-200 px-4 py-3.5 rounded-xl flex items-center gap-2.5 text-sm animate-[shake_0.35s_ease-in-out]">
              <FiAlertCircle className="text-base shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,0.95fr)] gap-7">
            {/* LEFT COLUMN: Shipping Address + Payment Method */}
            <div className="grid gap-6">
              {/* 1. SHIPPING ADDRESS */}
              <div className="bg-white dark:bg-[#1E1715] border border-[#EDE3D8] dark:border-[#362B27] rounded-2xl p-5 sm:p-6 shadow-xs transition-shadow duration-300 hover:shadow-md animate-[fadeInUp_0.45s_ease-out]">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-lg bg-[#FAF7F2] dark:bg-[#2B221F] border border-[#EDE3D8] dark:border-[#362B27] text-[#3B2926] dark:text-[#D9A6A0] grid place-items-center">
                      <FiMapPin className="text-sm" />
                    </span>
                    <div>
                      <h3 className="m-0 text-base sm:text-lg font-serif font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
                        Delivery Address
                      </h3>
                      <p className="m-0 text-xs text-[#242120]/60 dark:text-[#D6CCC2]">
                        Where should we deliver your beauty order?
                      </p>
                    </div>
                  </div>
                  {user?.shippingAddress && (
                    <span className="text-[11px] bg-[#FAF7F2] dark:bg-[#2B221F] border border-[#EDE3D8] dark:border-[#362B27] text-[#3B2926] dark:text-[#D9A6A0] px-2.5 py-1 rounded-full font-semibold">
                      Saved Address Loaded
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Full Name */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
                      Full Name <span className="text-[#D9A6A0] font-bold">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Ayush Mali"
                      value={address.fullName}
                      onChange={(e) => handleInputChange("fullName", e.target.value)}
                      className={`border px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] dark:bg-[#120E0D] text-[#242120] dark:text-[#FAF7F2] text-sm outline-none transition ${
                        fieldErrors.fullName ? "border-rose-500 address-input-error" : "border-[#EDE3D8] dark:border-[#362B27] focus:border-[#3B2926] dark:focus:border-[#D9A6A0]"
                      }`}
                    />
                    {fieldErrors.fullName && (
                      <span className="text-rose-500 text-xs">{fieldErrors.fullName}</span>
                    )}
                  </div>

                  {/* Mobile Phone */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
                      Contact Phone Number <span className="text-[#D9A6A0] font-bold">*</span>
                    </label>
                    <input
                      type="tel"
                      placeholder="10-digit mobile number"
                      maxLength={13}
                      value={address.phone}
                      onChange={(e) => handleInputChange("phone", e.target.value)}
                      className={`border px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] dark:bg-[#120E0D] text-[#242120] dark:text-[#FAF7F2] text-sm outline-none transition ${
                        fieldErrors.phone ? "border-rose-500 address-input-error" : "border-[#EDE3D8] dark:border-[#362B27] focus:border-[#3B2926] dark:focus:border-[#D9A6A0]"
                      }`}
                    />
                    {fieldErrors.phone && (
                      <span className="text-rose-500 text-xs">{fieldErrors.phone}</span>
                    )}
                  </div>

                  {/* Street / Flat / Area */}
                  <div className="sm:col-span-2 flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
                      Flat, House No., Building, Street <span className="text-[#D9A6A0] font-bold">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Flat 402, Rosewood Heights, MG Road"
                      value={address.street}
                      onChange={(e) => handleInputChange("street", e.target.value)}
                      className={`border px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] dark:bg-[#120E0D] text-[#242120] dark:text-[#FAF7F2] text-sm outline-none transition ${
                        fieldErrors.street ? "border-rose-500 address-input-error" : "border-[#EDE3D8] dark:border-[#362B27] focus:border-[#3B2926] dark:focus:border-[#D9A6A0]"
                      }`}
                    />
                    {fieldErrors.street && (
                      <span className="text-rose-500 text-xs">{fieldErrors.street}</span>
                    )}
                  </div>

                  {/* Landmark */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
                      Landmark <span className="text-[#242120]/50 dark:text-[#9E9188] font-normal">(Optional)</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Near Metro Station / City Mall"
                      value={address.landmark}
                      onChange={(e) => handleInputChange("landmark", e.target.value)}
                      className="border border-[#EDE3D8] dark:border-[#362B27] px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] dark:bg-[#120E0D] text-[#242120] dark:text-[#FAF7F2] text-sm outline-none focus:border-[#3B2926] dark:focus:border-[#D9A6A0]"
                    />
                  </div>

                  {/* City */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
                      City / District <span className="text-[#D9A6A0] font-bold">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. New Delhi"
                      value={address.city}
                      onChange={(e) => handleInputChange("city", e.target.value)}
                      className={`border px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] dark:bg-[#120E0D] text-[#242120] dark:text-[#FAF7F2] text-sm outline-none transition ${
                        fieldErrors.city ? "border-rose-500 address-input-error" : "border-[#EDE3D8] dark:border-[#362B27] focus:border-[#3B2926] dark:focus:border-[#D9A6A0]"
                      }`}
                    />
                    {fieldErrors.city && (
                      <span className="text-rose-500 text-xs">{fieldErrors.city}</span>
                    )}
                  </div>

                  {/* State Dropdown */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
                      State <span className="text-[#D9A6A0] font-bold">*</span>
                    </label>
                    <CustomSelect
                      ariaLabel="Select State"
                      value={address.state}
                      onChange={(nextVal) => handleInputChange("state", nextVal)}
                      options={INDIAN_STATES.map((s) => ({ value: s, label: s }))}
                      buttonClassName="h-[46px]"
                    />
                  </div>

                  {/* PIN Code */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
                      PIN Code <span className="text-[#D9A6A0] font-bold">*</span>
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      placeholder="e.g. 110001"
                      value={address.postalCode}
                      onChange={(e) => handleInputChange("postalCode", e.target.value)}
                      className={`border px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] dark:bg-[#120E0D] text-[#242120] dark:text-[#FAF7F2] text-sm outline-none transition ${
                        fieldErrors.postalCode ? "border-rose-500 address-input-error" : "border-[#EDE3D8] dark:border-[#362B27] focus:border-[#3B2926] dark:focus:border-[#D9A6A0]"
                      }`}
                    />
                    {fieldErrors.postalCode && (
                      <span className="text-rose-500 text-xs">{fieldErrors.postalCode}</span>
                    )}
                  </div>

                  {/* Save Address Checkbox */}
                  <div className="sm:col-span-2 flex items-center gap-2.5 mt-1">
                    <input
                      type="checkbox"
                      id="saveAddressCheck"
                      checked={saveAddress}
                      onChange={(e) => setSaveAddress(e.target.checked)}
                      className="w-4 h-4 accent-[#3B2926] dark:accent-[#D9A6A0] cursor-pointer"
                    />
                    <label
                      htmlFor="saveAddressCheck"
                      className="text-xs text-[#242120]/80 dark:text-[#D6CCC2] cursor-pointer select-none"
                    >
                      Save this as my default delivery address for future orders
                    </label>
                  </div>
                </div>
              </div>

              {/* 2. PAYMENT METHOD SELECTION */}
              <div className="bg-white dark:bg-[#1E1715] border border-[#EDE3D8] dark:border-[#362B27] rounded-2xl p-5 sm:p-6 shadow-xs transition-shadow duration-300 hover:shadow-md animate-[fadeInUp_0.55s_ease-out]">
                <div className="flex items-center gap-2.5 mb-5">
                  <span className="w-8 h-8 rounded-lg bg-[#FAF7F2] dark:bg-[#2B221F] border border-[#EDE3D8] dark:border-[#362B27] text-[#3B2926] dark:text-[#D9A6A0] grid place-items-center">
                    <FiCreditCard className="text-sm" />
                  </span>
                  <div>
                    <h3 className="m-0 text-base sm:text-lg font-serif font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
                      Payment Method
                    </h3>
                    <p className="m-0 text-xs text-[#242120]/60 dark:text-[#D6CCC2]">
                      Select your preferred way to pay
                    </p>
                  </div>
                </div>

                <div className="grid gap-3">
                  {/* Cash on Delivery option */}
                  <label
                    className={`group flex items-start gap-3.5 p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 hover:-translate-y-0.5 ${
                      paymentMethod === "cod"
                        ? "border-[#3B2926] dark:border-[#D9A6A0] bg-[#FAF7F2] dark:bg-[#2B221F] shadow-sm"
                        : "border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#120E0D] hover:border-[#D9A6A0]/60"
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cod"
                      checked={paymentMethod === "cod"}
                      onChange={() => setPaymentMethod("cod")}
                      className="sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 transition-all duration-200 ${
                        paymentMethod === "cod"
                          ? "border-[#3B2926] dark:border-[#D9A6A0] bg-[#3B2926] dark:bg-[#D9A6A0] scale-105"
                          : "border-[#D6CCC2] dark:border-[#453732]"
                      }`}
                    >
                      {paymentMethod === "cod" && (
                        <FiCheck className="h-3 w-3 text-[#FAF7F2] dark:text-[#120E0D] stroke-[3] animate-[fadeInScale_0.18s_ease-out]" />
                      )}
                    </span>
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <strong className="text-[#3B2926] dark:text-[#FAF7F2] text-sm sm:text-base">
                          Cash on Delivery (COD) / Pay at Doorstep
                        </strong>
                        <span className="text-[10px] bg-[#3B2926] dark:bg-[#D9A6A0] text-[#FAF7F2] dark:text-[#120E0D] px-2 py-0.5 rounded-full font-bold">
                          POPULAR
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#242120]/70 dark:text-[#D6CCC2]">
                        Pay via Cash, UPI QR code, or Card at the time of delivery. No advance payment required.
                      </p>
                    </div>
                  </label>

                  {/* Online Payment option — commented until Razorpay keys & popup are integrated
                  <label
                    className={`group flex items-start gap-3.5 p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 hover:-translate-y-0.5 ${
                      paymentMethod === "online"
                        ? "border-[#3B2926] dark:border-[#D9A6A0] bg-[#FAF7F2] dark:bg-[#2B221F] shadow-sm"
                        : "border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#120E0D] hover:border-[#D9A6A0]/60"
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="online"
                      checked={paymentMethod === "online"}
                      onChange={() => setPaymentMethod("online")}
                      className="sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 transition-all duration-200 ${
                        paymentMethod === "online"
                          ? "border-[#3B2926] dark:border-[#D9A6A0] bg-[#3B2926] dark:bg-[#D9A6A0] scale-105"
                          : "border-[#D6CCC2] dark:border-[#453732]"
                      }`}
                    >
                      {paymentMethod === "online" && (
                        <FiCheck className="h-3 w-3 text-[#FAF7F2] dark:text-[#120E0D] stroke-[3] animate-[fadeInScale_0.18s_ease-out]" />
                      )}
                    </span>
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <strong className="text-[#3B2926] dark:text-[#FAF7F2] text-sm sm:text-base">
                          Online Payment (UPI, Debit/Credit Card, NetBanking)
                        </strong>
                        <span className="text-[10px] bg-[#D9A6A0] text-[#3B2926] px-2 py-0.5 rounded-full font-bold">
                          INSTANT
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#242120]/70 dark:text-[#D6CCC2]">
                        Instant confirmation with GPay, PhonePe, Paytm, Visa/Mastercard, or NetBanking.
                      </p>
                    </div>
                  </label>
                  */}
                </div>

                {/* Trust Badges */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-5 pt-4 border-t border-[#EDE3D8] dark:border-[#362B27]">
                  <div className="flex items-center gap-2 text-xs text-[#242120]/70 dark:text-[#D6CCC2]">
                    <FiLock className="text-sm text-[#3B2926] dark:text-[#D9A6A0]" />
                    <span>100% Secure Checkout</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[#242120]/70 dark:text-[#D6CCC2]">
                    <FiShield className="text-sm text-[#3B2926] dark:text-[#D9A6A0]" />
                    <span>100% Genuine Cosmetics</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[#242120]/70 dark:text-[#D6CCC2]">
                    <FiRefreshCw className="text-sm text-[#3B2926] dark:text-[#D9A6A0]" />
                    <span>Easy 7-Day Returns</span>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: Order Summary & Bill Breakdown */}
            <div className="grid gap-5 self-start lg:sticky lg:top-28 animate-[fadeInUp_0.6s_ease-out]">
              {/* Free Delivery Bar */}
              <div className="bg-gradient-to-br from-[#FAF7F2] to-[#EDE3D8] dark:from-[#1E1715] dark:to-[#2B221F] border border-[#EDE3D8] dark:border-[#362B27] rounded-2xl p-4">
                {amountToFreeDelivery > 0 ? (
                  <div>
                    <div className="flex justify-between items-center text-xs font-semibold text-[#3B2926] dark:text-[#FAF7F2] mb-1.5">
                      <span>Add ₹{amountToFreeDelivery.toFixed(0)} more for FREE Delivery!</span>
                      <span>₹{subtotal.toFixed(0)}/₹{FREE_DELIVERY_THRESHOLD}</span>
                    </div>
                    <div className="h-1.5 bg-[#EDE3D8] dark:bg-[#362B27] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#3B2926] dark:bg-[#D9A6A0] rounded-full transition-all duration-500 ease-out"
                        style={{ width: `${Math.min(100, (subtotal / FREE_DELIVERY_THRESHOLD) * 100)}%` }}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-bold text-xs animate-[fadeInScale_0.3s_ease-out]">
                    <FiTruck className="text-base shrink-0" />
                    <span>Congratulations! You&apos;ve unlocked FREE Delivery</span>
                  </div>
                )}
              </div>

              {/* Order Items Preview */}
              <div className="bg-white dark:bg-[#1E1715] border border-[#EDE3D8] dark:border-[#362B27] rounded-2xl p-5 shadow-xs transition-shadow duration-300 hover:shadow-md">
                <div className="flex justify-between items-center mb-3.5">
                  <h3 className="m-0 text-base font-serif font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
                    Order Items ({cartItems.length})
                  </h3>
                  <Link
                    to="/cart"
                    className="text-xs text-[#D9A6A0] hover:underline font-bold"
                  >
                    Edit Cart
                  </Link>
                </div>

                <div className="max-h-60 overflow-y-auto grid gap-2.5 pr-1">
                  {loadingCart ? (
                    <p className="text-xs text-[#242120]/60 dark:text-[#D6CCC2]">Loading cart items...</p>
                  ) : cartItems.length === 0 ? (
                    <p className="text-xs text-[#242120]/60 dark:text-[#D6CCC2]">Your cart is empty.</p>
                  ) : (
                    cartItems.map((item) => (
                      <div
                        key={item.id || item.productId}
                        className="grid grid-cols-[52px_1fr_auto] gap-3 items-center p-2 rounded-xl bg-[#FAF7F2] dark:bg-[#120E0D] transition-transform duration-200 hover:translate-x-0.5"
                      >
                        <img
                          src={resolveImage(item.image)}
                          alt={item.title || item.name}
                          className="w-13 h-13 object-contain rounded-lg bg-white dark:bg-[#1E1715]"
                          onError={(e) => {
                            e.target.src = FALLBACK_IMAGE;
                          }}
                        />
                        <div className="min-w-0">
                          <strong className="block text-xs text-[#3B2926] dark:text-[#FAF7F2] truncate">
                            {item.title || item.name}
                          </strong>
                          <span className="text-[11px] text-[#242120]/60 dark:text-[#D6CCC2]">
                            Qty: {item.quantity} × ₹{Number(item.price || 0).toFixed(2)}
                          </span>
                        </div>
                        <span className="text-xs font-bold text-[#3B2926] dark:text-[#FAF7F2]">
                          ₹{(Number(item.price || 0) * Number(item.quantity || 1)).toFixed(2)}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Coupons & Price Summary */}
              <div className="bg-white dark:bg-[#1E1715] border border-[#EDE3D8] dark:border-[#362B27] rounded-2xl p-5 shadow-xs transition-shadow duration-300 hover:shadow-md">
                {/* Coupon Box */}
                <div className="mb-4">
                  <label className="block text-xs font-semibold text-[#3B2926] dark:text-[#FAF7F2] mb-2">
                    Apply Discount Coupon
                  </label>
                  {appliedCoupon ? (
                    <div className="flex items-center justify-between bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-3.5 py-2.5 rounded-xl animate-[fadeInScale_0.25s_ease-out]">
                      <div className="flex items-center gap-2">
                        <FiTag className="text-base text-emerald-700 dark:text-emerald-400" />
                        <div>
                          <strong className="text-xs text-emerald-800 dark:text-emerald-300">
                            {appliedCoupon.code} applied!
                          </strong>
                          <span className="block text-[11px] text-emerald-700 dark:text-emerald-400">
                            Saved ₹{discount.toFixed(2)}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleRemoveCoupon}
                        className="text-rose-600 dark:text-rose-400 text-xs font-bold hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="e.g. FIRST10 / SAVE10"
                          value={couponCode}
                          onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                          onKeyDown={(e) => e.key === "Enter" && handleCouponApply()}
                          className="flex-1 border border-[#EDE3D8] dark:border-[#362B27] px-3 py-2 rounded-lg bg-[#FAF7F2] dark:bg-[#120E0D] text-[#242120] dark:text-[#FAF7F2] text-xs outline-none focus:border-[#3B2926] dark:focus:border-[#D9A6A0] transition"
                        />
                        <button
                          type="button"
                          onClick={() => handleCouponApply()}
                          className="rounded-lg bg-[#3B2926] dark:bg-[#D9A6A0] text-[#FAF7F2] dark:text-[#120E0D] px-4 py-2 font-bold text-xs transition hover:opacity-90 active:scale-95"
                        >
                          Apply
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-1.5 mt-2.5">
                        {availableCoupons.slice(0, 4).map((c) => (
                          <button
                            key={c.code}
                            type="button"
                            onClick={() => handleCouponApply(c.code)}
                            className="border border-dashed border-[#EDE3D8] dark:border-[#362B27] rounded-md px-2.5 py-1 bg-[#FAF7F2] dark:bg-[#120E0D] text-[#3B2926] dark:text-[#D6CCC2] text-[11px] font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D9A6A0] hover:text-[#3B2926] dark:hover:text-[#D9A6A0] active:scale-95"
                          >
                            <FiTag className="inline mr-1 text-[10px]" /> {c.code}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Price Breakdown */}
                <div className="grid gap-2.5 pt-4 border-t border-[#EDE3D8] dark:border-[#362B27]">
                  <div className="flex justify-between text-xs text-[#242120]/70 dark:text-[#D6CCC2]">
                    <span>Bag Subtotal</span>
                    <span className="text-[#3B2926] dark:text-[#FAF7F2] font-semibold">
                      ₹{subtotal.toFixed(2)}
                    </span>
                  </div>

                  {discount > 0 && (
                    <div className="flex justify-between text-xs text-emerald-700 dark:text-emerald-400 animate-[slideDown_0.25s_ease-out]">
                      <span>Coupon Discount</span>
                      <span className="font-bold">-₹{discount.toFixed(2)}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-xs text-[#242120]/70 dark:text-[#D6CCC2]">
                    <span>Delivery Fee</span>
                    <span className={`font-semibold ${deliveryFee === 0 ? "text-emerald-700 dark:text-emerald-400" : "text-[#3B2926] dark:text-[#FAF7F2]"}`}>
                      {deliveryFee === 0 ? "FREE" : `₹${deliveryFee.toFixed(2)}`}
                    </span>
                  </div>

                  <div className="h-px bg-[#EDE3D8] dark:bg-[#362B27] my-1.5" />

                  <div className="flex justify-between items-center">
                    <div>
                      <strong className="block text-base text-[#3B2926] dark:text-[#FAF7F2]">
                        Total Payable
                      </strong>
                      <span className="text-[11px] text-[#242120]/60 dark:text-[#9E9188]">
                        Inclusive of all taxes
                      </span>
                    </div>
                    <strong className="text-xl font-serif text-[#3B2926] dark:text-[#D9A6A0] transition-transform duration-200">
                      ₹{total.toFixed(2)}
                    </strong>
                  </div>

                  {/* Submit Place Order Button */}
                  <AnimatedOrderButton
                    phase={orderPhase}
                    total={total}
                    disabled={placingOrder || cartItems.length === 0}
                    onClick={handlePlaceOrder}
                  />

                  <p className="mt-1 text-center text-[11px] text-[#242120]/60 dark:text-[#9E9188]">
                    By clicking Place Order, you agree to our{" "}
                    <Link to="/terms" className="underline hover:text-[#D9A6A0]">Terms of Service</Link> &{" "}
                    <Link to="/privacy" className="underline hover:text-[#D9A6A0]">Privacy Policy</Link>.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
