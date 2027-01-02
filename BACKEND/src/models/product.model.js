const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    brand: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    originalPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    category: {
      type: String,
      required: true,
      trim: true,
    },

    image: {
      type: String,
      required: true,
    },

    images: {
      type: [String],
      default: [],
    },

    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },

    stock: {
      type: Number,
      default: 0,
      min: 0,
    },

    slug: {
      type: String,
      trim: true,
      lowercase: true,
      index: true,
      sparse: true,
    },

    sku: {
      type: String,
      trim: true,
      uppercase: true,
      sparse: true,
    },

    variants: {
      type: [
        {
          sku: { type: String, trim: true, uppercase: true },
          label: { type: String, trim: true, required: true },
          shade: { type: String, trim: true },
          size: { type: String, trim: true },
          colorHex: { type: String, trim: true },
          price: { type: Number, min: 0, required: true },
          stock: { type: Number, min: 0, default: 0 },
        },
      ],
      default: [],
    },

    ingredients: {
      type: String,
      default: "",
      trim: true,
    },

    usageInstructions: {
      type: String,
      default: "",
      trim: true,
    },

    warnings: {
      type: String,
      default: "",
      trim: true,
    },

    seoTitle: {
      type: String,
      default: "",
      trim: true,
    },

    seoDescription: {
      type: String,
      default: "",
      trim: true,
    },

    isPublished: {
      type: Boolean,
      default: true,
    },

    isFeatured: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

productSchema.index({ price: 1 });
productSchema.index({ rating: -1 });
productSchema.index({ createdAt: -1 });
productSchema.index({ category: 1, price: 1 });
productSchema.index({ stock: 1 });
productSchema.index({ name: "text", brand: "text", description: "text" });

module.exports = mongoose.model("Product", productSchema);
