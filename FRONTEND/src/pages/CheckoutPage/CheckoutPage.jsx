import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FiMapPin,
  FiCreditCard,
  FiLock,
  FiCheckCircle,
  FiCheck,
  FiRefreshCw,
  FiTag,
  FiAlertCircle,
  FiTruck,
  FiShield,
} from "react-icons/fi";
import { useAuth } from "../../context/useAuth.js";
import { post } from "../../services/api";
import { clearCart, getCart } from "../../services/cartService.js";
import { useToast } from "../../components/common/Toast/useToast.js";
import { FALLBACK_IMAGE } from "../../utils/resolveImage.js";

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

const AVAILABLE_COUPONS = [
  {
    code: "SAVE10",
    discount: 10,
    minOrder: 50,
    type: "percent",
    description: "10% off on orders above ₹50",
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
    description: "Flat ₹50 off on orders above ₹200",
  },
  {
    code: "FIRST25",
    discount: 25,
    minOrder: 0,
    type: "percent",
    description: "25% off for first order",
  },
];

const getCartProductId = (item) => item?.productId || item?._id || item?.id;
const isValidMongoId = (value) => /^[0-9a-fA-F]{24}$/.test(String(value || ""));

const CheckoutPage = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const toast = useToast();

  const [cartItems, setCartItems] = useState([]);
  const [loadingCart, setLoadingCart] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [error, setError] = useState("");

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

    getCart()
      .then((items) => {
        if (active) setCartItems(items);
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

  const discount = useMemo(() => {
    if (!appliedCoupon) return 0;
    if (appliedCoupon.type === "flat") {
      return appliedCoupon.discount;
    }
    return (subtotal * appliedCoupon.discount) / 100;
  }, [appliedCoupon, subtotal]);

  const deliveryFee = subtotal >= 100 ? 0 : 5;
  const total = Math.max(0, subtotal - discount + deliveryFee);
  const amountToFreeDelivery = Math.max(0, 100 - subtotal);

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

  const handleCouponApply = () => {
    const code = couponCode.trim().toUpperCase();
    if (!code) {
      toast.error("Please enter a coupon code.");
      return;
    }

    const coupon = AVAILABLE_COUPONS.find((item) => item.code === code);
    if (!coupon) {
      toast.error("Invalid coupon code.");
      return;
    }

    if (subtotal < coupon.minOrder) {
      toast.error(
        `Minimum order of ₹${coupon.minOrder} required for ${coupon.code}.`,
      );
      return;
    }

    setAppliedCoupon(coupon);
    setError("");
    setCouponCode("");
    toast.success(`Coupon ${coupon.code} applied! Saved ₹${coupon.type === "flat" ? coupon.discount : ((subtotal * coupon.discount) / 100).toFixed(2)}`);
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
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
    setError("");

    try {
      const fullStreet = address.landmark
        ? `${address.street.trim()} (Landmark: ${address.landmark.trim()})`
        : address.street.trim();

      const payload = {
        items: cartItems.map((item) => ({
          productId: getCartProductId(item),
          quantity: Number(item.quantity || 1),
        })),
        couponCode: appliedCoupon?.code || "",
        shippingAddress: {
          fullName: address.fullName.trim(),
          phone: address.phone.trim(),
          street: fullStreet,
          city: address.city.trim(),
          state: address.state.trim(),
          postalCode: address.postalCode.trim(),
          country: "India",
        },
        paymentMethod,
        saveAddress,
      };

      const response = await post("/orders", payload);
      const order = response?.data || response;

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

      navigate("/order-confirmation", {
        state: {
          order,
          confirmationEmailSent: response?.confirmationEmailSent === true,
        },
      });
    } catch (err) {
      setError(err.message || "Unable to place order. Please check your information and try again.");
      toast.error(err.message || "Order placement failed.");
    } finally {
      setPlacingOrder(false);
    }
  };

  if (!isAuthenticated) return null;

  return (
    <div className="checkout-page [max-width:1200px] [margin:96px_auto_48px] [padding:0_20px_48px]">
      {/* Visual Stepper to eliminate any confusion */}
      <div className="checkout-stepper [display:flex] [align-items:center] [justify-content:center] [gap:16px] [margin-bottom:32px] [padding:16px] [background:var(--bg-card)] [border:1px_solid_var(--border-color)] [border-radius:14px]">
        <div className="step [display:flex] [align-items:center] [gap:8px] [color:var(--text-secondary)]">
          <span className="step-num [width:26px] [height:26px] [border-radius:50%] [background:#10b981] [color:#fff] [display:grid] [place-items:center] [font-size:13px]">
            <FiCheck className="stroke-[3]" />
          </span>
          <span className="[font-size:14px] [font-weight:600]">Bag</span>
        </div>
        <div className="step-divider [width:32px] [height:2px] [background:#10b981]" />
        <div className="step active [display:flex] [align-items:center] [gap:8px] [color:var(--text-primary)]">
          <span className="step-num [width:26px] [height:26px] [border-radius:50%] [background:var(--primary-color)] [color:#fff] [display:grid] [place-items:center] [font-size:12px] [font-weight:700]">2</span>
          <span className="[font-size:14px] [font-weight:700]">Address & Payment</span>
        </div>
        <div className="step-divider [width:32px] [height:2px] [background:var(--border-color)]" />
        <div className="step [display:flex] [align-items:center] [gap:8px] [color:var(--text-secondary)]">
          <span className="step-num [width:26px] [height:26px] [border-radius:50%] [background:var(--border-color)] [color:var(--text-secondary)] [display:grid] [place-items:center] [font-size:12px] [font-weight:700]">3</span>
          <span className="[font-size:14px] [font-weight:500]">Confirmation</span>
        </div>
      </div>

      <div className="checkout-container [display:grid] [gap:24px]">
        <div className="checkout-header">
          <p className="eyebrow text-xs font-bold uppercase tracking-[0.24em] text-[#D9A6A0] mb-1.5">
            Fast & Secure Vanity Checkout
          </p>
          <h1 className="font-serif text-3xl font-semibold text-[#3B2926] tracking-tight m-0">
            Delivery & Payment Ritual
          </h1>
        </div>

        {error && (
          <div className="checkout-error-banner [background:#fef2f2] [border:1px_solid:#fecaca] [color:#b91c1c] [padding:14px_18px] [border-radius:12px] [display:flex] [align-items:center] [gap:10px] [font-size:14px]">
            <FiAlertCircle className="text-base text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="checkout-grid [display:grid] [grid-template-columns:minmax(0,_1.45fr)_minmax(340px,_0.95fr)] [gap:28px] [@media(max-width:880px)]:[grid-template-columns:1fr]">
          {/* LEFT COLUMN: Shipping Address + Payment Method */}
          <div className="checkout-left [display:grid] [gap:24px]">
            {/* 1. SHIPPING ADDRESS */}
            <div className="checkout-card [background:var(--bg-card)] [border:1px_solid_var(--border-color)] [border-radius:18px] [padding:24px] [box-shadow:0_10px_25px_rgba(0,_0,_0,_0.03)]">
              <div className="[display:flex] [align-items:center] [justify-content:space-between] [margin-bottom:18px]">
                <div className="[display:flex] [align-items:center] [gap:10px]">
                  <span className="[width:32px] [height:32px] [border-radius:8px] [background:#FAF7F2] [border:1px_solid_#EDE3D8] [color:#3B2926] [display:grid] [place-items:center] [font-size:16px]">
                    <FiMapPin className="text-sm" />
                  </span>
                  <div>
                    <h3 className="[margin:0] [font-size:1.15rem] [color:var(--text-primary)]">
                      Delivery Address
                    </h3>
                    <p className="[margin:2px_0_0] [font-size:12px] [color:var(--text-secondary)]">
                      Where should we deliver your beauty order?
                    </p>
                  </div>
                </div>
                {user?.shippingAddress && (
                  <span className="[font-size:11px] [background:#FAF7F2] [border:1px_solid_#EDE3D8] [color:#3B2926] [padding:4px_10px] [border-radius:999px] [font-weight:600]">
                    Saved Address Loaded
                  </span>
                )}
              </div>

              <div className="address-form [display:grid] [grid-template-columns:repeat(2,_minmax(0,_1fr))] [gap:16px] [@media(max-width:600px)]:[grid-template-columns:1fr]">
                {/* Full Name */}
                <div className="form-group [display:flex] [flex-direction:column] [gap:6px]">
                  <label className="[font-size:13px] [font-weight:600] [color:var(--text-primary)]">
                    Full Name <span className="text-[#D9A6A0] font-bold">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Ayush Mali"
                    value={address.fullName}
                    onChange={(e) => handleInputChange("fullName", e.target.value)}
                    className={`[border:1px_solid] [padding:11px_14px] [border-radius:10px] [background:var(--bg-secondary)] [color:var(--text-primary)] [font:inherit] [font-size:14px] ${
                      fieldErrors.fullName ? "[border-color:#ef4444] address-input-error" : "[border-color:var(--border-color)]"
                    }`}
                  />
                  {fieldErrors.fullName && (
                    <span className="[color:#ef4444] [font-size:12px]">{fieldErrors.fullName}</span>
                  )}
                </div>

                {/* Mobile Phone */}
                <div className="form-group [display:flex] [flex-direction:column] [gap:6px]">
                  <label className="[font-size:13px] [font-weight:600] [color:var(--text-primary)]">
                    Contact Phone Number <span className="text-[#D9A6A0] font-bold">*</span>
                  </label>
                  <input
                    type="tel"
                    placeholder="10-digit mobile number"
                    maxLength={13}
                    value={address.phone}
                    onChange={(e) => handleInputChange("phone", e.target.value)}
                    className={`[border:1px_solid] [padding:11px_14px] [border-radius:10px] [background:var(--bg-secondary)] [color:var(--text-primary)] [font:inherit] [font-size:14px] ${
                      fieldErrors.phone ? "[border-color:#ef4444] address-input-error" : "[border-color:var(--border-color)]"
                    }`}
                  />
                  {fieldErrors.phone && (
                    <span className="[color:#ef4444] [font-size:12px]">{fieldErrors.phone}</span>
                  )}
                </div>

                {/* Street / Flat / Area */}
                <div className="form-group [grid-column:1_/_span_2] [@media(max-width:600px)]:[grid-column:1] [display:flex] [flex-direction:column] [gap:6px]">
                  <label className="[font-size:13px] [font-weight:600] [color:var(--text-primary)]">
                    Flat, House No., Building, Street <span className="text-[#D9A6A0] font-bold">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Flat 402, Rosewood Heights, MG Road"
                    value={address.street}
                    onChange={(e) => handleInputChange("street", e.target.value)}
                    className={`[border:1px_solid] [padding:11px_14px] [border-radius:10px] [background:var(--bg-secondary)] [color:var(--text-primary)] [font:inherit] [font-size:14px] ${
                      fieldErrors.street ? "[border-color:#ef4444] address-input-error" : "[border-color:var(--border-color)]"
                    }`}
                  />
                  {fieldErrors.street && (
                    <span className="[color:#ef4444] [font-size:12px]">{fieldErrors.street}</span>
                  )}
                </div>

                {/* Landmark */}
                <div className="form-group [display:flex] [flex-direction:column] [gap:6px]">
                  <label className="[font-size:13px] [font-weight:600] [color:var(--text-primary)]">
                    Landmark <span className="[color:var(--text-secondary)] [font-weight:400]">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Near Metro Station / City Mall"
                    value={address.landmark}
                    onChange={(e) => handleInputChange("landmark", e.target.value)}
                    className="[border:1px_solid_var(--border-color)] [padding:11px_14px] [border-radius:10px] [background:var(--bg-secondary)] [color:var(--text-primary)] [font:inherit] [font-size:14px]"
                  />
                </div>

                {/* City */}
                <div className="form-group [display:flex] [flex-direction:column] [gap:6px]">
                  <label className="[font-size:13px] [font-weight:600] [color:var(--text-primary)]">
                    City / District <span className="text-[#D9A6A0] font-bold">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. New Delhi"
                    value={address.city}
                    onChange={(e) => handleInputChange("city", e.target.value)}
                    className={`[border:1px_solid] [padding:11px_14px] [border-radius:10px] [background:var(--bg-secondary)] [color:var(--text-primary)] [font:inherit] [font-size:14px] ${
                      fieldErrors.city ? "[border-color:#ef4444] address-input-error" : "[border-color:var(--border-color)]"
                    }`}
                  />
                  {fieldErrors.city && (
                    <span className="[color:#ef4444] [font-size:12px]">{fieldErrors.city}</span>
                  )}
                </div>

                {/* State Dropdown */}
                <div className="form-group [display:flex] [flex-direction:column] [gap:6px]">
                  <label className="[font-size:13px] [font-weight:600] [color:var(--text-primary)]">
                    State <span className="text-[#D9A6A0] font-bold">*</span>
                  </label>
                  <select
                    value={address.state}
                    onChange={(e) => handleInputChange("state", e.target.value)}
                    className="[border:1px_solid_var(--border-color)] [padding:11px_14px] [border-radius:10px] [background:var(--bg-secondary)] [color:var(--text-primary)] [font:inherit] [font-size:14px] [cursor:pointer]"
                  >
                    {INDIAN_STATES.map((state) => (
                      <option key={state} value={state}>
                        {state}
                      </option>
                    ))}
                  </select>
                </div>

                {/* PIN Code */}
                <div className="form-group [display:flex] [flex-direction:column] [gap:6px]">
                  <label className="[font-size:13px] [font-weight:600] [color:var(--text-primary)]">
                    PIN Code <span className="text-[#D9A6A0] font-bold">*</span>
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="e.g. 110001"
                    value={address.postalCode}
                    onChange={(e) => handleInputChange("postalCode", e.target.value)}
                    className={`[border:1px_solid] [padding:11px_14px] [border-radius:10px] [background:var(--bg-secondary)] [color:var(--text-primary)] [font:inherit] [font-size:14px] ${
                      fieldErrors.postalCode ? "[border-color:#ef4444] address-input-error" : "[border-color:var(--border-color)]"
                    }`}
                  />
                  {fieldErrors.postalCode && (
                    <span className="[color:#ef4444] [font-size:12px]">{fieldErrors.postalCode}</span>
                  )}
                </div>

                {/* Save Address Checkbox */}
                <div className="[grid-column:1_/_span_2] [@media(max-width:600px)]:[grid-column:1] [display:flex] [align-items:center] [gap:10px] [margin-top:6px]">
                  <input
                    type="checkbox"
                    id="saveAddressCheck"
                    checked={saveAddress}
                    onChange={(e) => setSaveAddress(e.target.checked)}
                    className="[width:18px] [height:18px] [accent-color:var(--primary-color)] [cursor:pointer]"
                  />
                  <label
                    htmlFor="saveAddressCheck"
                    className="[font-size:13px] [color:var(--text-primary)] [cursor:pointer] [user-select:none]"
                  >
                    Save this as my default delivery address for future orders
                  </label>
                </div>
              </div>
            </div>

            {/* 2. PAYMENT METHOD SELECTION */}
            <div className="checkout-card [background:var(--bg-card)] [border:1px_solid_var(--border-color)] [border-radius:18px] [padding:24px] [box-shadow:0_10px_25px_rgba(0,_0,_0,_0.03)]">
              <div className="[display:flex] [align-items:center] [gap:10px] [margin-bottom:18px]">
                <span className="[width:32px] [height:32px] [border-radius:8px] [background:#FAF7F2] [border:1px_solid_#EDE3D8] [color:#3B2926] [display:grid] [place-items:center] [font-size:16px]">
                  <FiCreditCard className="text-sm" />
                </span>
                <div>
                  <h3 className="[margin:0] [font-size:1.15rem] [color:var(--text-primary)]">
                    Payment Method
                  </h3>
                  <p className="[margin:2px_0_0] [font-size:12px] [color:var(--text-secondary)]">
                    Select your preferred way to pay
                  </p>
                </div>
              </div>

              <div className="payment-options [display:grid] [gap:12px]">
                {/* Cash on Delivery option */}
                <label
                  className={`payment-option-card [display:flex] [align-items:flex-start] [gap:14px] [padding:16px] [border-radius:12px] [border:2px_solid] [cursor:pointer] [transition:all_0.2s] ${
                    paymentMethod === "cod"
                      ? "[border-color:#3B2926] [background:#FAF7F2]"
                      : "[border-color:var(--border-color)] [background:var(--bg-secondary)]"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cod"
                    checked={paymentMethod === "cod"}
                    onChange={() => setPaymentMethod("cod")}
                    className="[margin-top:4px] [accent-color:#3B2926] [cursor:pointer]"
                  />
                  <div className="[flex:1]">
                    <div className="[display:flex] [align-items:center] [gap:8px]">
                      <strong className="[color:var(--text-primary)] [font-size:15px]">
                        Cash on Delivery (COD) / Pay at Doorstep
                      </strong>
                      <span className="[font-size:11px] [background:#3B2926] [color:#FAF7F2] [padding:2px_8px] [border-radius:999px] [font-weight:700]">
                        POPULAR
                      </span>
                    </div>
                    <p className="[margin:4px_0_0] [font-size:13px] [color:var(--text-secondary)]">
                      Pay via Cash, UPI QR code, or Card at the time of delivery. No advance payment required.
                    </p>
                  </div>
                </label>

                {/* Online Payment option */}
                <label
                  className={`payment-option-card [display:flex] [align-items:flex-start] [gap:14px] [padding:16px] [border-radius:12px] [border:2px_solid] [cursor:pointer] [transition:all_0.2s] ${
                    paymentMethod === "online"
                      ? "[border-color:#3B2926] [background:#FAF7F2]"
                      : "[border-color:var(--border-color)] [background:var(--bg-secondary)]"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="online"
                    checked={paymentMethod === "online"}
                    onChange={() => setPaymentMethod("online")}
                    className="[margin-top:4px] [accent-color:#3B2926] [cursor:pointer]"
                  />
                  <div className="[flex:1]">
                    <div className="[display:flex] [align-items:center] [gap:8px]">
                      <strong className="[color:var(--text-primary)] [font-size:15px]">
                        Online Payment (UPI, Debit/Credit Card, NetBanking)
                      </strong>
                      <span className="[font-size:11px] [background:#D9A6A0] [color:#3B2926] [padding:2px_8px] [border-radius:999px] [font-weight:700]">
                        INSTANT
                      </span>
                    </div>
                    <p className="[margin:4px_0_0] [font-size:13px] [color:var(--text-secondary)]">
                      Pay securely with GPay, PhonePe, Paytm, Visa/Mastercard, or NetBanking.
                    </p>
                  </div>
                </label>
              </div>

              {/* Trust Badges */}
              <div className="trust-strip [display:grid] [grid-template-columns:repeat(3,_1fr)] [gap:12px] [margin-top:20px] [padding-top:16px] [border-top:1px_solid_var(--border-color)] [@media(max-width:600px)]:[grid-template-columns:1fr]">
                <div className="[display:flex] [align-items:center] [gap:8px] [font-size:12px] [color:var(--text-secondary)]">
                  <FiLock className="text-sm text-[#3B2926]" />
                  <span>100% Secure Checkout</span>
                </div>
                <div className="[display:flex] [align-items:center] [gap:8px] [font-size:12px] [color:var(--text-secondary)]">
                  <FiShield className="text-sm text-[#3B2926]" />
                  <span>100% Genuine Cosmetics</span>
                </div>
                <div className="[display:flex] [align-items:center] [gap:8px] [font-size:12px] [color:var(--text-secondary)]">
                  <FiRefreshCw className="text-sm text-[#3B2926]" />
                  <span>Easy 7-Day Returns</span>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Order Summary & Bill Breakdown */}
          <div className="checkout-right [display:grid] [gap:20px] [align-self:start]">
            {/* Free Delivery Bar */}
            <div className="free-delivery-badge [background:linear-gradient(135deg,_#FAF7F2,_#EDE3D8)] [border:1px_solid_#EDE3D8] [border-radius:14px] [padding:14px_18px]">
              {amountToFreeDelivery > 0 ? (
                <div>
                  <div className="[display:flex] [justify-content:space-between] [align-items:center] [font-size:13px] [font-weight:600] [color:#3B2926] [margin-bottom:6px]">
                    <span>Add ₹{amountToFreeDelivery.toFixed(2)} more for FREE Delivery!</span>
                    <span>₹{subtotal.toFixed(0)}/₹100</span>
                  </div>
                  <div className="[height:6px] [background:#EDE3D8] [border-radius:999px] [overflow:hidden]">
                    <div
                      className="[height:100%] [background:#3B2926] [border-radius:999px] [transition:width_0.3s]"
                      style={{ width: `${Math.min(100, (subtotal / 100) * 100)}%` }}
                    />
                  </div>
                </div>
              ) : (
                <div className="[display:flex] [align-items:center] [gap:8px] [color:#15803d] [font-weight:700] [font-size:13px]">
                  <FiTruck className="text-base" />
                  <span>Congratulations! You&apos;ve unlocked FREE Delivery</span>
                </div>
              )}
            </div>

            {/* Order Items Preview */}
            <div className="checkout-card [background:var(--bg-card)] [border:1px_solid_var(--border-color)] [border-radius:18px] [padding:20px] [box-shadow:0_10px_25px_rgba(0,_0,_0,_0.03)]">
              <div className="[display:flex] [justify-content:space-between] [align-items:center] [margin-bottom:14px]">
                <h3 className="[margin:0] [font-size:1rem] [color:var(--text-primary)]">
                  Order Items ({cartItems.length})
                </h3>
                <Link
                  to="/cart"
                  className="[font-size:12px] [color:var(--primary-color)] [font-weight:600] [text-decoration:none]"
                >
                  Edit Cart
                </Link>
              </div>

              <div className="cart-preview-list [max-height:240px] [overflow-y:auto] [display:grid] [gap:12px] [padding-right:4px]">
                {loadingCart ? (
                  <p className="[font-size:13px] [color:var(--text-secondary)]">Loading cart items...</p>
                ) : cartItems.length === 0 ? (
                  <p className="[font-size:13px] [color:var(--text-secondary)]">Your cart is empty.</p>
                ) : (
                  cartItems.map((item) => (
                    <div
                      key={item.id || item.productId}
                      className="[display:grid] [grid-template-columns:54px_1fr_auto] [gap:12px] [align-items:center] [padding:8px] [border-radius:10px] [background:var(--bg-secondary)]"
                    >
                      <img
                        src={item.image}
                        alt={item.title || item.name}
                        className="[width:54px] [height:54px] [object-fit:cover] [border-radius:8px]"
                        onError={(e) => {
                          e.target.src = FALLBACK_IMAGE;
                        }}
                      />
                      <div className="[min-width:0]">
                        <strong className="[display:block] [font-size:13px] [color:var(--text-primary)] [white-space:nowrap] [overflow:hidden] [text-overflow:ellipsis]">
                          {item.title || item.name}
                        </strong>
                        <span className="[font-size:12px] [color:var(--text-secondary)]">
                          Qty: {item.quantity} × ₹{Number(item.price || 0).toFixed(2)}
                        </span>
                      </div>
                      <span className="[font-size:13px] [font-weight:700] [color:var(--text-primary)]">
                        ₹{(Number(item.price || 0) * Number(item.quantity || 1)).toFixed(2)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Coupons & Price Summary */}
            <div className="checkout-card [background:var(--bg-card)] [border:1px_solid_var(--border-color)] [border-radius:18px] [padding:20px] [box-shadow:0_10px_25px_rgba(0,_0,_0,_0.03)]">
              {/* Coupon Box */}
              <div className="[margin-bottom:16px]">
                <label className="[display:block] [font-size:13px] [font-weight:600] [color:var(--text-primary)] [margin-bottom:8px]">
                  Apply Discount Coupon
                </label>
                {appliedCoupon ? (
                  <div className="[display:flex] [align-items:center] [justify-content:space-between] [background:#dcfce7] [border:1px_solid:#86efac] [padding:10px_14px] [border-radius:10px]">
                    <div className="[display:flex] [align-items:center] [gap:8px]">
                      <FiTag className="text-base text-emerald-700" />
                      <div>
                        <strong className="[font-size:13px] [color:#15803d]">
                          {appliedCoupon.code} applied!
                        </strong>
                        <span className="[display:block] [font-size:11px] [color:#166534]">
                          Saved ₹{discount.toFixed(2)}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleRemoveCoupon}
                      className="[border:none] [background:transparent] [color:#dc2626] [font-size:12px] [font-weight:700] [cursor:pointer]"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div>
                    <div className="[display:flex] [gap:8px]">
                      <input
                        type="text"
                        placeholder="e.g. SAVE10 / FLAT50"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                        className="[flex:1] [border:1px_solid_var(--border-color)] [padding:10px_12px] [border-radius:8px] [background:var(--bg-secondary)] [color:var(--text-primary)] [font:inherit] [font-size:13px]"
                      />
                      <button
                        type="button"
                        onClick={handleCouponApply}
                        className="[border:none] [border-radius:8px] [background:var(--primary-color)] [color:#fff] [padding:10px_16px] [font-weight:700] [cursor:pointer] [font-size:13px]"
                      >
                        Apply
                      </button>
                    </div>

                    <div className="[display:flex] [flex-wrap:wrap] [gap:6px] [margin-top:10px]">
                      {AVAILABLE_COUPONS.map((c) => (
                        <button
                          key={c.code}
                          type="button"
                          onClick={() => {
                            if (subtotal < c.minOrder) {
                              toast.error(`Minimum order of ₹${c.minOrder} required for ${c.code}.`);
                              return;
                            }
                            setAppliedCoupon(c);
                            setCouponCode("");
                            toast.success(`Coupon ${c.code} applied!`);
                          }}
                          className="[border:1px_dashed_var(--border-color)] [border-radius:6px] [padding:4px_8px] [background:var(--bg-secondary)] [color:var(--text-primary)] [font-size:11px] [font-weight:600] [cursor:pointer]"
                        >
                          <FiTag className="inline mr-1 text-[10px]" /> {c.code}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Price Breakdown */}
              <div className="price-breakdown [display:grid] [gap:10px] [padding-top:16px] [border-top:1px_solid_var(--border-color)]">
                <div className="[display:flex] [justify-content:space-between] [font-size:14px] [color:var(--text-secondary)]">
                  <span>Bag Subtotal</span>
                  <span className="[color:var(--text-primary)] [font-weight:600]">
                    ₹{subtotal.toFixed(2)}
                  </span>
                </div>

                {discount > 0 && (
                  <div className="[display:flex] [justify-content:space-between] [font-size:14px] [color:#15803d]">
                    <span>Coupon Discount</span>
                    <span className="[font-weight:700]">-₹{discount.toFixed(2)}</span>
                  </div>
                )}

                <div className="[display:flex] [justify-content:space-between] [font-size:14px] [color:var(--text-secondary)]">
                  <span>Delivery Fee</span>
                  <span className={`[font-weight:600] ${deliveryFee === 0 ? "[color:#15803d]" : "[color:var(--text-primary)]"}`}>
                    {deliveryFee === 0 ? "FREE" : `₹${deliveryFee.toFixed(2)}`}
                  </span>
                </div>

                <div className="[height:1px] [background:var(--border-color)] [margin:6px_0]" />

                <div className="[display:flex] [justify-content:space-between] [align-items:center]">
                  <div>
                    <strong className="[display:block] [font-size:1.15rem] [color:var(--text-primary)]">
                      Total Payable
                    </strong>
                    <span className="[font-size:11px] [color:var(--text-secondary)]">
                      Inclusive of all taxes
                    </span>
                  </div>
                  <strong className="[font-size:1.4rem] font-serif [color:#3B2926]">
                    ₹{total.toFixed(2)}
                  </strong>
                </div>

                {/* Submit Place Order Button */}
                <button
                  type="button"
                  onClick={handlePlaceOrder}
                  disabled={placingOrder || cartItems.length === 0}
                  className="[margin-top:12px] [width:100%] [border:none] [border-radius:999px] [background:#3B2926] hover:[background:#242120] [color:#FAF7F2] [padding:16px] [font-size:0.95rem] [font-weight:700] [text-transform:uppercase] [letter-spacing:0.12em] [cursor:pointer] [box-shadow:0_8px_20px_rgba(59,_41,_38,_0.2)] [transition:all_0.2s] hover:[transform:translateY(-1px)] disabled:[opacity:0.5] disabled:[cursor:not-allowed]"
                >
                  {placingOrder
                    ? "Confirming Your Vanity Order..."
                    : `Place Order (${paymentMethod === "cod" ? "Cash on Delivery" : "Online"} - ₹${total.toFixed(2)})`}
                </button>

                <p className="[margin:8px_0_0] [text-align:center] [font-size:11px] [color:var(--text-secondary)]">
                  By clicking Place Order, you agree to our Terms of Service & Privacy Policy.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
