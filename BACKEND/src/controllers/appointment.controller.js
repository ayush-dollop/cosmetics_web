const appointmentService = require("../services/appointment.service");
const { recordAuditLog } = require("../services/auditLog.service");

const getAvailableSlots = async (req, res) => {
  const { artistId, serviceId, date } = req.query;
  const slots = await appointmentService.getAvailableSlots({
    artistId,
    serviceId,
    date,
  });
  res.status(200).json({ success: true, data: slots });
};

const createAppointment = async (req, res) => {
  const appointment = await appointmentService.createAppointment(
    req.user.id || req.user._id,
    req.body,
  );
  res.status(201).json({
    success: true,
    message: "Appointment request submitted",
    data: appointment,
  });
};

const getMyAppointments = async (req, res) => {
  const appointments = await appointmentService.getCustomerAppointments(
    req.user.id || req.user._id,
  );
  res.status(200).json({ success: true, data: appointments });
};

const cancelMyAppointment = async (req, res) => {
  const appointment = await appointmentService.cancelCustomerAppointment(
    req.user.id || req.user._id,
    req.params.id,
    req.body?.reason,
  );
  res.status(200).json({
    success: true,
    message: "Appointment cancelled",
    data: appointment,
  });
};

const rescheduleMyAppointment = async (req, res) => {
  const appointment = await appointmentService.rescheduleCustomerAppointment(
    req.user.id || req.user._id,
    req.params.id,
    req.body || {},
  );
  res.status(200).json({
    success: true,
    message: "Appointment rescheduled",
    data: appointment,
  });
};

const getAdminAppointments = async (req, res) => {
  const appointments = await appointmentService.getAllAppointmentsAdmin(
    req.query,
  );
  res.status(200).json({ success: true, data: appointments });
};

const updateAppointmentStatus = async (req, res) => {
  const actorId = req.user.id || req.user._id;
  const actorRole = req.user.role;
  const appointment = await appointmentService.updateAppointmentStatusStaff({
    appointmentId: req.params.id,
    status: req.body?.status,
    reason: req.body?.reason,
    actorId,
    actorRole,
    artistOnlyScope: actorRole === "artist",
  });

  recordAuditLog({
    req,
    action: "APPOINTMENT_STATUS_UPDATED",
    targetType: "Appointment",
    targetId: appointment._id,
    targetLabel: appointment.bookingRef,
    details: { status: appointment.status, reason: req.body?.reason || "" },
  });

  res.status(200).json({
    success: true,
    message: "Appointment status updated",
    data: appointment,
  });
};

module.exports = {
  getAvailableSlots,
  createAppointment,
  getMyAppointments,
  cancelMyAppointment,
  rescheduleMyAppointment,
  getAdminAppointments,
  updateAppointmentStatus,
};
