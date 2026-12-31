const Coupon = require("../models/coupon.model");
const AppError = require("../utils/AppError");

const validateCoupon = async (code, subtotal, userId) => {
  if (!code || typeof subtotal !== "number") {
    throw new AppError("Coupon code and valid subtotal are required", 400, "INVALID_INPUT");
  }

  const coupon = await Coupon.findOne({ code: code.toUpperCase(), isActive: true });
  if (!coupon) {
    throw new AppError("Invalid or expired coupon code", 404, "COUPON_NOT_FOUND");
  }

  const check = coupon.isValidForUser(userId, subtotal);
  if (!check.valid) {
    throw new AppError(check.message, 400, "COUPON_INELIGIBLE");
  }

  const discountAmount = coupon.calculateDiscount(subtotal);

  return {
    code: coupon.code,
    discountType: coupon.discountType,
    discountValue: coupon.discountValue,
    discountAmount,
    finalSubtotal: Math.max(0, subtotal - discountAmount),
  };
};

const getActiveCoupons = async () => {
  return Coupon.find({
    isActive: true,
    validTill: { $gt: new Date() },
  })
    .select("code description discountType discountValue minOrderAmount maxDiscountAmount validTill")
    .sort({ discountValue: -1 });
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

