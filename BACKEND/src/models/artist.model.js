const mongoose = require("mongoose");

const artistSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      sparse: true,
      index: true,
    },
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
    specialty: {
      type: String,
      required: true,
      trim: true,
    },
    experienceYears: {
      type: Number,
      default: 3,
      min: 0,
    },
    bio: {
      type: String,
      required: true,
      trim: true,
    },
    profileImage: {
      type: String,
      required: true,
    },
    portfolioImages: {
      type: [String],
      default: [],
    },
    servicesOffered: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Service",
      },
    ],
    serviceLocations: {
      type: [String],
      enum: ["studio", "home"],
      default: ["studio", "home"],
    },
    // 0 = Sun ... 6 = Sat
    workingDays: {
      type: [Number],
      default: [1, 2, 3, 4, 5, 6],
    },
    startHour: {
      type: String,
      default: "10:00",
    },
    endHour: {
      type: String,
      default: "19:00",
    },
    holidays: {
      type: [String], // YYYY-MM-DD
      default: [],
    },
    rating: {
      type: Number,
      default: 4.9,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    isApproved: {
      type: Boolean,
      default: true,
      index: true,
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

module.exports = mongoose.model("Artist", artistSchema);
