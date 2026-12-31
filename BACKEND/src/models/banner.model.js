const mongoose = require("mongoose");

const bannerSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    subtitle: {
      type: String,
      default: "",
      trim: true,
    },
    badge: {
      type: String,
      default: "", // e.g. "FLAT 40% OFF", "NEW COLLECTION"
    },
    image: {
      type: String,
      required: true,
    },
    link: {
      type: String,
      default: "/products",
    },
    position: {
      type: String,
      enum: ["hero", "promo_strip", "trending", "sidebar"],
      default: "hero",
      index: true,
    },
    order: {
      type: Number,
      default: 0,
    },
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

module.exports = mongoose.model("Banner", bannerSchema);

