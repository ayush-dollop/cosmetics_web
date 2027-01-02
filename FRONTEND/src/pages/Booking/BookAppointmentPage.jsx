import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiMapPin,
  FiUser,
} from "react-icons/fi";
import { get, post } from "../../services/api";
import { useAuth } from "../../context/useAuth";
import { useToast } from "../../components/common/Toast/useToast";
import CustomSelect from "../../components/common/CustomSelect/CustomSelect";

const getTodayISO = () => new Date().toISOString().slice(0, 10);

export default function BookAppointmentPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const toast = useToast();

  const [services, setServices] = useState([]);
  const [artists, setArtists] = useState([]);
  const [slots, setSlots] = useState([]);
  const [loadingInit, setLoadingInit] = useState(true);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  const [form, setForm] = useState({
    serviceId: searchParams.get("service") || "",
    artistId: searchParams.get("artist") || "",
    locationType: "studio",
    eventAddress: "",
    appointmentDate: getTodayISO(),
    startTime: "",
    contactName: user?.name || "",
    contactPhone: user?.phone || "",
    notes: "",
  });

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        contactName: prev.contactName || user.name || "",
        contactPhone: prev.contactPhone || user.phone || "",
      }));
    }
  }, [user]);

  useEffect(() => {
    let active = true;
    Promise.all([get("/services"), get("/artists")])
      .then(([sRes, aRes]) => {
        if (!active) return;
        const sList = sRes?.data || [];
        const aList = aRes?.data || [];
        setServices(sList);
        setArtists(aList);
        setForm((prev) => ({
          ...prev,
          serviceId: prev.serviceId || sList[0]?._id || "",
          artistId: prev.artistId || aList[0]?._id || "",
        }));
      })
      .catch((err) => {
        toast.error(err.message || "Unable to load services and artists.");
      })
      .finally(() => {
        if (active) setLoadingInit(false);
      });
    return () => {
      active = false;
    };
  }, [toast]);

  const selectedService = useMemo(
    () => services.find((s) => s._id === form.serviceId) || null,
    [services, form.serviceId],
  );
  const selectedArtist = useMemo(
    () => artists.find((a) => a._id === form.artistId) || null,
    [artists, form.artistId],
  );

  // Fetch live available slots whenever artist, service, or date changes
  useEffect(() => {
    if (!form.artistId || !form.serviceId || !form.appointmentDate) return;
    let active = true;
    setLoadingSlots(true);
    setForm((prev) => ({ ...prev, startTime: "" }));

    get(
      `/appointments/slots?artistId=${encodeURIComponent(form.artistId)}&serviceId=${encodeURIComponent(form.serviceId)}&date=${encodeURIComponent(form.appointmentDate)}`,
    )
      .then((res) => {
        if (active) setSlots(res?.data || []);
      })
      .catch(() => {
        if (active) setSlots([]);
      })
      .finally(() => {
        if (active) setLoadingSlots(false);
      });

    return () => {
      active = false;
    };
  }, [form.artistId, form.serviceId, form.appointmentDate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.info("Please sign in to confirm your appointment booking.");
      navigate("/login", { state: { from: { pathname: "/book" } } });
      return;
    }
    if (!form.serviceId || !form.artistId || !form.startTime) {
      toast.error("Please select a service, artist, date, and available time slot.");
      return;
    }
    if (form.locationType === "home" && !form.eventAddress.trim()) {
      toast.error("Please enter your event / home address.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await post("/appointments", form);
      setConfirmedBooking(res?.data);
      toast.success("Appointment requested! Reference: " + res?.data?.bookingRef);
    } catch (err) {
      toast.error(err.message || "Unable to complete booking.");
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedBooking) {
    return (
      <main className="min-h-screen bg-[#FAF7F2] dark:bg-[#120E0D] px-4 py-14 text-[#242120] dark:text-[#FAF7F2]">
        <div className="mx-auto max-w-xl rounded-3xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-emerald-600 text-white shadow-md">
            <FiCheckCircle className="text-3xl" />
          </div>
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-emerald-600 dark:text-emerald-400">
            Appointment Requested
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
            {confirmedBooking.bookingRef}
          </h1>
          <p className="mt-2 text-xs text-[#242120]/75 dark:text-[#D6CCC2]">
            {confirmedBooking.serviceSnapshot?.name} with {confirmedBooking.artistSnapshot?.name}
          </p>
          <div className="mt-6 rounded-2xl border border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2] dark:bg-[#120E0D] p-4 text-xs space-y-1.5">
            <p>
              <strong>Date &amp; Time:</strong> {confirmedBooking.appointmentDate} · {confirmedBooking.startTime} – {confirmedBooking.endTime}
            </p>
            <p>
              <strong>Location:</strong> {confirmedBooking.locationType === "home" ? confirmedBooking.eventAddress : "Lumina Beauty Studio"}
            </p>
            <p>
              <strong>Estimated Fee:</strong> ₹{Number(confirmedBooking.price || 0).toLocaleString("en-IN")}
            </p>
          </div>
          <div className="mt-6 flex flex-col sm:flex-row justify-center gap-3">
            <Link
              to="/appointments"
              className="rounded-full bg-[#3B2926] dark:bg-[#D9A6A0] px-7 py-3 text-xs font-bold uppercase tracking-wider text-[#FAF7F2] dark:text-[#120E0D]"
            >
              View My Appointments
            </Link>
            <Link
              to="/services"
              className="rounded-full border border-[#EDE3D8] dark:border-[#362B27] px-6 py-3 text-xs font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2]"
            >
              Browse Services
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FAF7F2] dark:bg-[#120E0D] text-[#242120] dark:text-[#FAF7F2] py-10 sm:py-14 transition-colors">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="mb-8 border-b border-[#EDE3D8] dark:border-[#362B27] pb-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#D9A6A0] mb-1">
            Studio Reservation
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
            Book a Makeup Appointment
          </h1>
          <p className="mt-1 text-xs text-[#242120]/70 dark:text-[#D6CCC2]">
            Real-time artist availability with automatic conflict prevention.
          </p>
        </div>

        {loadingInit ? (
          <div className="h-96 rounded-3xl border border-[#EDE3D8] dark:border-[#362B27] bg-white/60 dark:bg-[#1E1715]/60 animate-pulse" />
        ) : (
          <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-7">
            <div className="lg:col-span-8 space-y-6 rounded-3xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] p-6 sm:p-8 shadow-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2]">
                    1. Makeup Service
                  </label>
                  <CustomSelect
                    ariaLabel="Select Makeup Service"
                    value={form.serviceId}
                    onChange={(val) => setForm((p) => ({ ...p, serviceId: val }))}
                    options={services.map((s) => ({
                      value: s._id,
                      label: `${s.name} (₹${Number(s.price).toLocaleString("en-IN")})`,
                    }))}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2]">
                    2. Choose Artist
                  </label>
                  <CustomSelect
                    ariaLabel="Select Makeup Artist"
                    value={form.artistId}
                    onChange={(val) => setForm((p) => ({ ...p, artistId: val }))}
                    options={artists.map((a) => ({
                      value: a._id,
                      label: `${a.name} · ${a.specialty}`,
                    }))}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2]">
                    3. Service Location
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {["studio", "home"].map((loc) => (
                      <button
                        key={loc}
                        type="button"
                        onClick={() => setForm((p) => ({ ...p, locationType: loc }))}
                        className={`h-11 rounded-xl border text-xs font-bold uppercase tracking-wider transition cursor-pointer ${
                          form.locationType === loc
                            ? "border-[#3B2926] dark:border-[#D9A6A0] bg-[#3B2926] dark:bg-[#D9A6A0] text-[#FAF7F2] dark:text-[#120E0D]"
                            : "border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2] dark:bg-[#120E0D] text-[#3B2926] dark:text-[#FAF7F2]"
                        }`}
                      >
                        {loc === "studio" ? "At Studio" : "Home / Event"}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="appointmentDate"
                    className="text-xs font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2]"
                  >
                    4. Preferred Date
                  </label>
                  <input
                    id="appointmentDate"
                    type="date"
                    min={getTodayISO()}
                    value={form.appointmentDate}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, appointmentDate: e.target.value }))
                    }
                    className="h-11 w-full rounded-xl border border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2] dark:bg-[#120E0D] px-3.5 text-sm text-[#242120] dark:text-[#FAF7F2] outline-none focus:border-[#D9A6A0]"
                  />
                </div>
              </div>

              {form.locationType === "home" && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="eventAddress"
                    className="text-xs font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2]"
                  >
                    Event / Venue Address
                  </label>
                  <input
                    id="eventAddress"
                    type="text"
                    required
                    placeholder="Full address, hotel/venue name & landmark"
                    value={form.eventAddress}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, eventAddress: e.target.value }))
                    }
                    className="h-11 w-full rounded-xl border border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2] dark:bg-[#120E0D] px-3.5 text-sm text-[#242120] dark:text-[#FAF7F2] outline-none focus:border-[#D9A6A0]"
                  />
                </div>
              )}

              {/* Live Time Slots */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2]">
                  5. Available Time Slots
                </label>
                {loadingSlots ? (
                  <p className="text-xs text-[#242120]/60 dark:text-[#9E9188]">
                    Checking artist schedule...
                  </p>
                ) : slots.length === 0 ? (
                  <p className="rounded-xl border border-amber-200 dark:border-amber-900/50 bg-amber-50 dark:bg-amber-950/30 p-3 text-xs text-amber-800 dark:text-amber-300">
                    No open slots on this date (holiday, non-working day, or fully booked). Please choose another date or artist.
                  </p>
                ) : (
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
                    {slots.map((slot) => (
                      <button
                        key={slot.startTime}
                        type="button"
                        onClick={() =>
                          setForm((p) => ({ ...p, startTime: slot.startTime }))
                        }
                        className={`rounded-xl border py-2.5 text-xs font-bold transition cursor-pointer ${
                          form.startTime === slot.startTime
                            ? "border-[#3B2926] dark:border-[#D9A6A0] bg-[#3B2926] dark:bg-[#D9A6A0] text-[#FAF7F2] dark:text-[#120E0D]"
                            : "border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2] dark:bg-[#120E0D] text-[#3B2926] dark:text-[#FAF7F2] hover:border-[#D9A6A0]"
                        }`}
                      >
                        {slot.startTime}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  placeholder="Contact Name"
                  value={form.contactName}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, contactName: e.target.value }))
                  }
                  className="h-11 rounded-xl border border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2] dark:bg-[#120E0D] px-3.5 text-sm outline-none focus:border-[#D9A6A0]"
                />
                <input
                  type="tel"
                  required
                  placeholder="Contact Phone"
                  value={form.contactPhone}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, contactPhone: e.target.value }))
                  }
                  className="h-11 rounded-xl border border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2] dark:bg-[#120E0D] px-3.5 text-sm outline-none focus:border-[#D9A6A0]"
                />
              </div>

              <textarea
                rows={2}
                placeholder="Look preferences, skin sensitivities, or event notes (optional)"
                value={form.notes}
                onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
                className="w-full rounded-xl border border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2] dark:bg-[#120E0D] p-3.5 text-sm outline-none focus:border-[#D9A6A0]"
              />
            </div>

            {/* Summary Sidebar */}
            <aside className="lg:col-span-4 space-y-5 self-start lg:sticky lg:top-28 rounded-3xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] p-6 shadow-xs">
              <h2 className="font-serif text-xl font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
                Booking Summary
              </h2>
              <div className="space-y-3 text-xs text-[#242120]/80 dark:text-[#D6CCC2]">
                <div className="flex items-start gap-2.5">
                  <FiCalendar className="mt-0.5 text-[#D9A6A0]" />
                  <div>
                    <strong className="block text-[#3B2926] dark:text-[#FAF7F2]">
                      {selectedService?.name || "Select Service"}
                    </strong>
                    <span>{selectedService?.category}</span>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <FiUser className="mt-0.5 text-[#D9A6A0]" />
                  <span>{selectedArtist?.name || "Select Artist"}</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <FiClock className="mt-0.5 text-[#D9A6A0]" />
                  <span>
                    {form.appointmentDate} · {form.startTime || "Choose slot"} ({selectedService?.durationMinutes || 90} mins)
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <FiMapPin className="mt-0.5 text-[#D9A6A0]" />
                  <span>{form.locationType === "home" ? "On-Location / Home" : "Lumina Beauty Studio"}</span>
                </div>
              </div>

              <div className="border-t border-[#EDE3D8] dark:border-[#362B27] pt-4 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider">Total Fee</span>
                <strong className="font-serif text-2xl text-[#3B2926] dark:text-[#D9A6A0]">
                  ₹{Number(selectedService?.price || 0).toLocaleString("en-IN")}
                </strong>
              </div>

              <button
                type="submit"
                disabled={submitting || !form.startTime}
                className="w-full h-12 rounded-full bg-[#3B2926] dark:bg-[#D9A6A0] text-xs font-bold uppercase tracking-[0.18em] text-[#FAF7F2] dark:text-[#120E0D] shadow-md transition hover:opacity-95 disabled:opacity-50 cursor-pointer"
              >
                {submitting ? "Confirming Slot..." : "Request Appointment"}
              </button>
            </aside>
          </form>
        )}
      </div>
    </main>
  );
}
