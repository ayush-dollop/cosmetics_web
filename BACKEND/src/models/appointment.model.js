const mongoose = require("mongoose");
const crypto = require("crypto");

const createBookingRef = () => {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `LUM-${date}-${suffix}`;
};

const appointmentSchema = new mongoose.Schema(
  {
    bookingRef: {
      type: String,
      unique: true,
      default: createBookingRef,
      index: true,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Service",
      required: true,
    },
    serviceSnapshot: {
      name: { type: String, required: true },
      category: { type: String },
      price: { type: Number, required: true },
      durationMinutes: { type: Number, required: true },
    },
    artist: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Artist",
      required: true,
      index: true,
    },
    artistSnapshot: {
      name: { type: String, required: true },
      specialty: { type: String },
    },
    locationType: {
      type: String,
      enum: ["studio", "home"],
      default: "studio",
    },
    eventAddress: {
      type: String,
      trim: true,
      default: "",
    },
    contactName: {
      type: String,
      required: true,
      trim: true,
    },
    contactPhone: {
      type: String,
      required: true,
      trim: true,
    },
    appointmentDate: {
      type: String, // YYYY-MM-DD
      required: true,
      index: true,
    },
    startTime: {
      type: String, // HH:mm
      required: true,
    },
    endTime: {
      type: String, // HH:mm
      required: true,
    },
    durationMinutes: {
      type: Number,
      required: true,
    },
    bufferMinutes: {
      type: Number,
      default: 30,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    notes: {
      type: String,
      trim: true,
      default: "",
    },
    status: {
      type: String,
      enum: [
        "pending",
        "confirmed",
        "rejected",
        "rescheduled",
        "in_progress",
        "completed",
        "cancelled",
        "no_show",
      ],
      default: "pending",
      index: true,
    },
    statusHistory: [
      {
        status: { type: String, required: true },
        changedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        role: { type: String },
        reason: { type: String, default: "" },
        changedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true },
);

appointmentSchema.index({ artist: 1, appointmentDate: 1, status: 1 });

module.exports = mongoose.model("Appointment", appointmentSchema);
