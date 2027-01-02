const mongoose = require("mongoose");

const serviceSchema = new mongoose.Schema(
  {
    name: {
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
        "Bridal Makeup",
        "Engagement Makeup",
        "Party Makeup",
        "Reception Makeup",
        "Photoshoot Makeup",
        "HD Makeup",
        "Personal Makeup Session",
        "Makeup Consultation",
      ],
      required: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    image: {
      type: String,
      required: true,
    },
    gallery: {
      type: [String],
      default: [],
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    durationMinutes: {
      type: Number,
      required: true,
      min: 15,
      default: 90,
    },
    bufferMinutes: {
      type: Number,
      default: 30,
      min: 0,
    },
    inclusions: {
      type: [String],
      default: [],
    },
    terms: {
      type: String,
      default: "Rescheduling permitted up to 24 hours prior to the appointment.",
    },
    locationsAllowed: {
      type: [String],
      enum: ["studio", "home"],
      default: ["studio", "home"],
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    isDemo: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Service", serviceSchema);
