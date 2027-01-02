const Appointment = require("../models/appointment.model");
const Service = require("../models/service.model");
const Artist = require("../models/artist.model");
const User = require("../models/user.model");
const AppError = require("../utils/AppError");
const { sendOrderStatusEmail } = require("./email.service");

const ACTIVE_BOOKING_STATUSES = [
  "pending",
  "confirmed",
  "rescheduled",
  "in_progress",
];

const toMinutes = (hhmm) => {
  const [h, m] = String(hhmm || "").split(":").map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m) || h < 0 || h > 23 || m < 0 || m > 59) {
    return null;
  }
  return h * 60 + m;
};

const toHHMM = (minutes) => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
};

const isValidDateString = (value) => /^\d{4}-\d{2}-\d{2}$/.test(String(value || ""));

const getDayOfWeek = (dateStr) => {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
};

const getAvailableSlots = async ({ artistId, serviceId, date }) => {
  if (!isValidDateString(date)) {
    throw new AppError("Valid date (YYYY-MM-DD) is required", 400);
  }

  const [artist, service] = await Promise.all([
    Artist.findById(artistId).lean(),
    Service.findById(serviceId).lean(),
  ]);

  if (!artist || !artist.isActive || !artist.isApproved) {
    throw new AppError("Selected artist is not available", 404);
  }
  if (!service || !service.isActive) {
    throw new AppError("Selected service is not available", 404);
  }

  const dayOfWeek = getDayOfWeek(date);
  if (
    Array.isArray(artist.workingDays) &&
    !artist.workingDays.includes(dayOfWeek)
  ) {
    return [];
  }
  if (Array.isArray(artist.holidays) && artist.holidays.includes(date)) {
    return [];
  }

  const startMin = toMinutes(artist.startHour || "10:00");
  const endMin = toMinutes(artist.endHour || "19:00");
  if (startMin === null || endMin === null || startMin >= endMin) {
    return [];
  }

  const duration = Number(service.durationMinutes || 90);
  const buffer = Number(service.bufferMinutes ?? 30);

  const existingBookings = await Appointment.find({
    artist: artist._id,
    appointmentDate: date,
    status: { $in: ACTIVE_BOOKING_STATUSES },
  })
    .select("startTime endTime bufferMinutes")
    .lean();

  const occupiedRanges = existingBookings
    .map((b) => {
      const s = toMinutes(b.startTime);
      const e = toMinutes(b.endTime);
      if (s === null || e === null) return null;
      return { start: s, end: e + Number(b.bufferMinutes ?? 30) };
    })
    .filter(Boolean);

  const slots = [];
  const step = 30;
  for (let candidate = startMin; candidate + duration <= endMin; candidate += step) {
    const candidateEndWithBuffer = candidate + duration + buffer;
    const conflicts = occupiedRanges.some(
      (r) => candidate < r.end && candidateEndWithBuffer > r.start,
    );
    if (!conflicts) {
      slots.push({
        startTime: toHHMM(candidate),
        endTime: toHHMM(candidate + duration),
      });
    }
  }

  return slots;
};

const createAppointment = async (customerId, payload) => {
  const {
    serviceId,
    artistId,
    locationType = "studio",
    eventAddress = "",
    contactName,
    contactPhone,
    appointmentDate,
    startTime,
    notes = "",
  } = payload || {};

  if (!serviceId || !artistId || !appointmentDate || !startTime) {
    throw new AppError("Service, artist, date, and time slot are required", 400);
  }
  if (!isValidDateString(appointmentDate)) {
    throw new AppError("Appointment date must be YYYY-MM-DD", 400);
  }

  const startMin = toMinutes(startTime);
  if (startMin === null) {
    throw new AppError("Valid start time (HH:mm) is required", 400);
  }

  const [customer, service, artist] = await Promise.all([
    User.findById(customerId).select("name email phone"),
    Service.findById(serviceId),
    Artist.findById(artistId),
  ]);

  if (!customer) throw new AppError("Customer account not found", 404);
  if (!service || !service.isActive) throw new AppError("Service not available", 404);
  if (!artist || !artist.isActive || !artist.isApproved) {
    throw new AppError("Artist not available", 404);
  }

  if (
    Array.isArray(service.locationsAllowed) &&
    !service.locationsAllowed.includes(locationType)
  ) {
    throw new AppError(`This service is not available for ${locationType} location`, 400);
  }
  if (
    Array.isArray(artist.serviceLocations) &&
    !artist.serviceLocations.includes(locationType)
  ) {
    throw new AppError(`Selected artist does not support ${locationType} appointments`, 400);
  }
  if (locationType === "home" && !String(eventAddress || "").trim()) {
    throw new AppError("Event / home address is required for on-location appointments", 400);
  }

  const availableSlots = await getAvailableSlots({
    artistId: artist._id,
    serviceId: service._id,
    date: appointmentDate,
  });

  const matchingSlot = availableSlots.find((s) => s.startTime === startTime);
  if (!matchingSlot) {
    throw new AppError(
      "Selected time slot is no longer available. Please choose another slot.",
      409,
    );
  }

  const appointment = await Appointment.create({
    customer: customer._id,
    service: service._id,
    serviceSnapshot: {
      name: service.name,
      category: service.category,
      price: service.price,
      durationMinutes: service.durationMinutes,
    },
    artist: artist._id,
    artistSnapshot: {
      name: artist.name,
      specialty: artist.specialty,
    },
    locationType,
    eventAddress: String(eventAddress || "").trim(),
    contactName: String(contactName || customer.name || "").trim(),
    contactPhone: String(contactPhone || customer.phone || "").trim(),
    appointmentDate,
    startTime: matchingSlot.startTime,
    endTime: matchingSlot.endTime,
    durationMinutes: service.durationMinutes,
    bufferMinutes: service.bufferMinutes ?? 30,
    price: service.price,
    notes: String(notes || "").trim(),
    status: "pending",
    statusHistory: [
      {
        status: "pending",
        changedBy: customer._id,
        role: "user",
        reason: "Appointment requested by customer",
      },
    ],
  });

  // Best-effort confirmation email (reuses existing Nodemailer transport safely)
  if (customer.email) {
    sendOrderStatusEmail({
      email: customer.email,
      customerName: customer.name,
      orderNumber: appointment.bookingRef,
      status: `Appointment Requested (${appointment.appointmentDate} at ${appointment.startTime})`,
    }).catch(() => {});
  }

  return appointment;
};

const getCustomerAppointments = async (customerId) =>
  Appointment.find({ customer: customerId })
    .sort({ appointmentDate: -1, startTime: -1 })
    .populate("service", "name category image price durationMinutes")
    .populate("artist", "name specialty profileImage");

const cancelCustomerAppointment = async (customerId, appointmentId, reason = "") => {
  const appointment = await Appointment.findOne({
    _id: appointmentId,
    customer: customerId,
  });
  if (!appointment) throw new AppError("Appointment not found", 404);
  if (["completed", "cancelled", "rejected"].includes(appointment.status)) {
    throw new AppError(`Cannot cancel an appointment that is ${appointment.status}`, 400);
  }

  appointment.status = "cancelled";
  appointment.statusHistory.push({
    status: "cancelled",
    changedBy: customerId,
    role: "user",
    reason: String(reason || "Cancelled by customer").trim(),
  });
  await appointment.save();
  return appointment;
};

const rescheduleCustomerAppointment = async (
  customerId,
  appointmentId,
  { appointmentDate, startTime, reason = "" },
) => {
  const appointment = await Appointment.findOne({
    _id: appointmentId,
    customer: customerId,
  });
  if (!appointment) throw new AppError("Appointment not found", 404);
  if (["completed", "cancelled", "rejected"].includes(appointment.status)) {
    throw new AppError(`Cannot reschedule an appointment that is ${appointment.status}`, 400);
  }

  const available = await getAvailableSlots({
    artistId: appointment.artist,
    serviceId: appointment.service,
    date: appointmentDate,
  });
  const matching = available.find((s) => s.startTime === startTime);
  if (!matching) {
    throw new AppError("Requested reschedule slot is unavailable", 409);
  }

  appointment.appointmentDate = appointmentDate;
  appointment.startTime = matching.startTime;
  appointment.endTime = matching.endTime;
  appointment.status = "rescheduled";
  appointment.statusHistory.push({
    status: "rescheduled",
    changedBy: customerId,
    role: "user",
    reason: String(reason || `Rescheduled to ${appointmentDate} ${startTime}`).trim(),
  });
  await appointment.save();
  return appointment;
};

const getAllAppointmentsAdmin = async ({ status, artistId, date } = {}) => {
  const filter = {};
  if (status) filter.status = status;
  if (artistId) filter.artist = artistId;
  if (date) filter.appointmentDate = date;

  return Appointment.find(filter)
    .sort({ appointmentDate: -1, startTime: 1 })
    .populate("customer", "name email phone")
    .populate("service", "name category price durationMinutes")
    .populate("artist", "name specialty");
};

const updateAppointmentStatusStaff = async ({
  appointmentId,
  status,
  reason = "",
  actorId,
  actorRole,
  artistOnlyScope = false,
}) => {
  const appointment = await Appointment.findById(appointmentId);
  if (!appointment) throw new AppError("Appointment not found", 404);

  if (artistOnlyScope) {
    const artistProfile = await Artist.findOne({ user: actorId });
    if (
      !artistProfile ||
      String(artistProfile._id) !== String(appointment.artist)
    ) {
      throw new AppError("You can only update your own assigned appointments", 403);
    }
    const artistAllowed = ["confirmed", "in_progress", "completed", "no_show"];
    if (!artistAllowed.includes(status)) {
      throw new AppError("Artists cannot set this appointment status", 403);
    }
  }

  appointment.status = status;
  appointment.statusHistory.push({
    status,
    changedBy: actorId,
    role: actorRole,
    reason: String(reason || "").trim(),
  });
  await appointment.save();
  return appointment;
};

module.exports = {
  getAvailableSlots,
  createAppointment,
  getCustomerAppointments,
  cancelCustomerAppointment,
  rescheduleCustomerAppointment,
  getAllAppointmentsAdmin,
  updateAppointmentStatusStaff,
};
