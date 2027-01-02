const express = require("express");
const appointmentController = require("../controllers/appointment.controller");
const asyncHandler = require("../middleware/asyncHandler");
const protect = require("../middleware/auth.middleware");
const adminOnly = require("../middleware/admin.middleware");

const router = express.Router();

// Public slot availability check
router.get("/slots", asyncHandler(appointmentController.getAvailableSlots));

// Authenticated customer routes
router.use(protect);
router.post("/", asyncHandler(appointmentController.createAppointment));
router.get("/my", asyncHandler(appointmentController.getMyAppointments));
router.patch("/:id/cancel", asyncHandler(appointmentController.cancelMyAppointment));
router.patch("/:id/reschedule", asyncHandler(appointmentController.rescheduleMyAppointment));

// Admin & Order Manager routes
router.get(
  "/admin/all",
  adminOnly.requireRoles("manager", "order_manager"),
  asyncHandler(appointmentController.getAdminAppointments),
);

// Staff & Artist appointment status update
router.patch(
  "/:id/status",
  adminOnly.requireRoles("manager", "order_manager", "artist"),
  asyncHandler(appointmentController.updateAppointmentStatus),
);

module.exports = router;
