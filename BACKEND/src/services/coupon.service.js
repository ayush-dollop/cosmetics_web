const Coupon = require("../models/coupon.model");
const AppError = require("../utils/AppError");

const BUILTIN_COUPONS = [
  {
    code: "FIRST10",
    description: "10% welcome privilege on your first beauty ritual",
    discountType: "percentage",
    discountValue: 10,
    minOrderAmount: 0,
    maxDiscountAmount: 500,
  },
  {
    code: "FIRST25",
    description: "25% off on your first couture vanity order",
    discountType: "percentage",
    discountValue: 25,
    minOrderAmount: 0,
    maxDiscountAmount: 1000,
  },
  {
    code: "SAVE10",
    description: "10% off on orders above ₹499",
    discountType: "percentage",
    discountValue: 10,
    minOrderAmount: 499,
    maxDiscountAmount: 750,
  },
  {
    code: "SAVE20",
    description: "20% off on orders above ₹1,499",
    discountType: "percentage",
    discountValue: 20,
    minOrderAmount: 1499,
    maxDiscountAmount: 1200,
  },
  {
    code: "FLAT50",
    description: "Flat ₹50 off on orders above ₹200",
    discountType: "fixed",
    discountValue: 50,
    minOrderAmount: 200,
    maxDiscountAmount: null,
  },
  {
    code: "GLOWRULES",
    description: "15% seasonal campaign privilege on orders above ₹1,499",
    discountType: "percentage",
    discountValue: 15,
    minOrderAmount: 1499,
    maxDiscountAmount: 1000,
  },
];

const calculateBuiltinDiscount = (coupon, subtotal) => {
  let discount =
    coupon.discountType === "percentage"
      ? (subtotal * coupon.discountValue) / 100
      : Math.min(coupon.discountValue, subtotal);
  if (coupon.maxDiscountAmount && discount > coupon.maxDiscountAmount) {
    discount = coupon.maxDiscountAmount;
  }
  return Math.min(subtotal, Math.round(discount * 100) / 100);
};

const validateCoupon = async (code, subtotal, userId) => {
  const numericSubtotal = Number(subtotal);
  if (!code || !Number.isFinite(numericSubtotal) || numericSubtotal < 0) {
    throw new AppError("Coupon code and valid subtotal are required", 400, "INVALID_INPUT");
  }

  const normalized = String(code).trim().toUpperCase();
  const coupon = await Coupon.findOne({ code: normalized, isActive: true });
  if (coupon) {
    const check = coupon.isValidForUser(userId, numericSubtotal);
    if (!check.valid) {
      throw new AppError(check.message, 400, "COUPON_INELIGIBLE");
    }

    const discountAmount = Math.min(
      numericSubtotal,
      coupon.calculateDiscount(numericSubtotal),
    );

    return {
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      discountAmount,
      finalSubtotal: Math.max(0, Number((numericSubtotal - discountAmount).toFixed(2))),
    };
  }

  const builtin = BUILTIN_COUPONS.find((entry) => entry.code === normalized);
  if (!builtin) {
    throw new AppError("Invalid or expired coupon code", 404, "COUPON_NOT_FOUND");
  }

  if (numericSubtotal < builtin.minOrderAmount) {
    throw new AppError(
      `Minimum order amount of ₹${builtin.minOrderAmount} required for this coupon`,
      400,
      "COUPON_INELIGIBLE",
    );
  }

  const discountAmount = calculateBuiltinDiscount(builtin, numericSubtotal);

  return {
    code: builtin.code,
    discountType: builtin.discountType,
    discountValue: builtin.discountValue,
    discountAmount,
    finalSubtotal: Math.max(0, Number((numericSubtotal - discountAmount).toFixed(2))),
  };
};

const getActiveCoupons = async () => {
  const dbCoupons = await Coupon.find({
    isActive: true,
    validTill: { $gt: new Date() },
  })
    .select("code description discountType discountValue minOrderAmount maxDiscountAmount validTill")
    .sort({ discountValue: -1 })
    .lean();

  const existingCodes = new Set(dbCoupons.map((c) => c.code));
  const mergedBuiltins = BUILTIN_COUPONS.filter((c) => !existingCodes.has(c.code));
  return [...dbCoupons, ...mergedBuiltins];
};

const getAllCoupons = async () => {
  return Coupon.find().sort({ createdAt: -1 });
};

const createCoupon = async (data) => {
  const {
    code,
    description,
    discountType,
    discountValue,
    minOrderAmount,
    maxDiscountAmount,
    validFrom,
    validTill,
    usageLimit,
    userUsageLimit,
  } = data;

  if (!code || !discountValue || !validTill) {
    throw new AppError("code, discountValue, and validTill are required", 400, "MISSING_REQUIRED_FIELDS");
  }

  const existing = await Coupon.findOne({ code: code.toUpperCase() });
  if (existing) {
    throw new AppError("Coupon with this code already exists", 409, "COUPON_EXISTS");
  }

  return Coupon.create({
    code: code.toUpperCase(),
    description,
    discountType: discountType || "percentage",
    discountValue,
    minOrderAmount: minOrderAmount || 0,
    maxDiscountAmount: maxDiscountAmount || null,
    validFrom: validFrom || Date.now(),
    validTill: new Date(validTill),
    usageLimit: usageLimit || 1000,
    userUsageLimit: userUsageLimit || 1,
  });
};

const updateCoupon = async (id, data) => {
  const coupon = await Coupon.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  });

  if (!coupon) {
    throw new AppError("Coupon not found", 404, "COUPON_NOT_FOUND");
  }

  return coupon;
};

const deleteCoupon = async (id) => {
  const coupon = await Coupon.findByIdAndDelete(id);
  if (!coupon) {
    throw new AppError("Coupon not found", 404, "COUPON_NOT_FOUND");
  }
  return true;
};

module.exports = {
  validateCoupon,
  getActiveCoupons,
  getAllCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon,
};

