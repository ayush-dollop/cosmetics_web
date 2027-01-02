import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiCalendar, FiClock, FiMapPin, FiPlus, FiXCircle } from "react-icons/fi";
import { get, patch } from "../../services/api";
import { useToast } from "../../components/common/Toast/useToast";
import CustomerAccountNav from "../../components/common/CustomerAccountNav/CustomerAccountNav";

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const loadAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await get("/appointments/my");
      setAppointments(res?.data || []);
    } catch (err) {
      toast.error(err.message || "Unable to load appointments.");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  const handleCancel = async (id) => {
    try {
      await patch(`/appointments/${id}/cancel`, { reason: "Cancelled by customer" });
      toast.success("Appointment cancelled.");
      loadAppointments();
    } catch (err) {
      toast.error(err.message || "Unable to cancel appointment.");
    }
  };

  return (
    <main className="min-h-screen bg-[#FAF7F2] dark:bg-[#120E0D] px-4 pb-20 pt-8 text-[#242120] dark:text-[#FAF7F2] sm:px-6 transition-colors">
      <div className="mx-auto max-w-5xl">
        <CustomerAccountNav />

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#EDE3D8] dark:border-[#362B27] pb-6">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#D9A6A0]">
              Studio Schedule
            </p>
            <h1 className="font-serif text-3xl font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
              My Appointments
            </h1>
          </div>
          <Link
            to="/book"
            className="inline-flex items-center gap-2 rounded-full bg-[#3B2926] dark:bg-[#D9A6A0] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-[#FAF7F2] dark:text-[#120E0D]"
          >
            <FiPlus /> Book Appointment
          </Link>
        </div>

        {loading ? (
          <div className="h-48 rounded-3xl border border-[#EDE3D8] dark:border-[#362B27] bg-white/60 dark:bg-[#1E1715]/60 animate-pulse" />
        ) : appointments.length === 0 ? (
          <div className="rounded-3xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] p-12 text-center">
            <FiCalendar className="mx-auto mb-3 text-3xl text-[#D9A6A0]" />
            <h2 className="font-serif text-xl font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
              No studio appointments yet
            </h2>
            <p className="mt-1 text-xs text-[#242120]/70 dark:text-[#D6CCC2]">
              Explore bridal, party, HD makeup, or personal consultations.
            </p>
            <Link
              to="/services"
              className="mt-5 inline-block rounded-full bg-[#3B2926] dark:bg-[#D9A6A0] px-7 py-3 text-xs font-bold uppercase tracking-wider text-[#FAF7F2] dark:text-[#120E0D]"
            >
              Explore Services
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {appointments.map((apt) => {
              const canCancel = !["completed", "cancelled", "rejected"].includes(apt.status);
              return (
                <div
                  key={apt._id}
                  className="rounded-2xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#D9A6A0]">
                        {apt.bookingRef}
                      </span>
                      <span className="rounded-full bg-[#FAF7F2] dark:bg-[#120E0D] border border-[#EDE3D8] dark:border-[#362B27] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                        {apt.status.replace(/_/g, " ")}
                      </span>
                    </div>
                    <h2 className="font-serif text-lg font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
                      {apt.serviceSnapshot?.name} · {apt.artistSnapshot?.name}
                    </h2>
                    <div className="flex flex-wrap gap-4 text-xs text-[#242120]/70 dark:text-[#D6CCC2]">
                      <span className="inline-flex items-center gap-1">
                        <FiClock className="text-[#D9A6A0]" />
                        {apt.appointmentDate} · {apt.startTime} – {apt.endTime}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <FiMapPin className="text-[#D9A6A0]" />
                        {apt.locationType === "home" ? apt.eventAddress : "Lumina Studio"}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <strong className="font-serif text-lg text-[#3B2926] dark:text-[#D9A6A0]">
                      ₹{Number(apt.price || 0).toLocaleString("en-IN")}
                    </strong>
                    {canCancel && (
                      <button
                        type="button"
                        onClick={() => handleCancel(apt._id)}
                        className="inline-flex items-center gap-1 rounded-full border border-rose-200 dark:border-rose-900/50 px-3.5 py-1.5 text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                      >
                        <FiXCircle /> Cancel
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
