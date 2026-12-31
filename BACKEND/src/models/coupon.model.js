const mongoose = require("mongoose");

const couponSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    description: {
      type: String,
      default: "",
    },
    discountType: {
      type: String,
      enum: ["percentage", "fixed"],
      default: "percentage",
    },
    discountValue: {
      type: Number,
      required: true,
      min: 1,
    },
    minOrderAmount: {
      type: Number,
      default: 0,
    },
    maxDiscountAmount: {
      type: Number,
      default: null, // For capping percentage discounts, e.g. 20% up to ₹500
    },
    validFrom: {
      type: Date,
      default: Date.now,
    },
    validTill: {
      type: Date,
      required: true,
    },
    usageLimit: {
      type: Number,
      default: 1000,
    },
    usedCount: {
      type: Number,
      default: 0,
    },
    userUsageLimit: {
      type: Number,
      default: 1, // Max times a single user can use this coupon
    },
    usedBy: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        },
        order: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Order",
        },
        usedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

couponSchema.methods.isValidForUser = function (userId, orderSubtotal) {
  const now = new Date();
  if (!this.isActive) return { valid: false, message: "Coupon is inactive" };
  if (now < this.validFrom) return { valid: false, message: "Coupon is not yet active" };
  if (now > this.validTill) return { valid: false, message: "Coupon has expired" };
  if (this.usedCount >= this.usageLimit) return { valid: false, message: "Coupon usage limit reached" };
  if (orderSubtotal < this.minOrderAmount) {
    return {
      valid: false,
      message: `Minimum order amount of ₹${this.minOrderAmount} required for this coupon`,
    };
  }

  if (userId) {
    const userUses = this.usedBy.filter(
      (entry) => entry.user && entry.user.toString() === userId.toString()
    ).length;
    if (userUses >= this.userUsageLimit) {
      return { valid: false, message: "You have already reached the usage limit for this coupon" };
    }
  }

  return { valid: true };
};

couponSchema.methods.calculateDiscount = function (orderSubtotal) {
  let discount = 0;
  if (this.discountType === "percentage") {
    discount = (orderSubtotal * this.discountValue) / 100;
    if (this.maxDiscountAmount && discount > this.maxDiscountAmount) {
      discount = this.maxDiscountAmount;
    }
  } else {
    discount = Math.min(this.discountValue, orderSubtotal);
  }
  return Math.round(discount * 100) / 100;
};

couponSchema.index({ code: 1, isActive: 1, validTill: 1 });

module.exports = mongoose.model("Coupon", couponSchema);

