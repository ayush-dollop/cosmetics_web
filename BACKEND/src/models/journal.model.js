const mongoose = require("mongoose");

const journalSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    category: {
      type: String,
      enum: [
        "Bridal Looks",
        "Skincare Science",
        "Makeup Tutorials",
        "Product Guides",
        "Editorial Trends",
      ],
      default: "Skincare Science",
    },
    excerpt: {
      type: String,
      required: true,
      trim: true,
    },
    content: {
      type: String,
      required: true,
    },
    coverImage: {
      type: String,
      required: true,
    },
    authorName: {
      type: String,
      default: "Lumina Editorial Desk",
      trim: true,
    },
    readTimeMinutes: {
      type: Number,
      default: 4,
      min: 1,
    },
    tags: {
      type: [String],
      default: [],
    },
    seoTitle: {
      type: String,
      default: "",
    },
    seoDescription: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "published",
      index: true,
    },
    publishedAt: {
      type: Date,
      default: Date.now,
    },
    isDemo: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("JournalArticle", journalSchema);
