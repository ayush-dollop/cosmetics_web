import { useCallback, useEffect, useState } from "react";
import { FiCalendar, FiClock, FiUser } from "react-icons/fi";
import { get, patch } from "../../services/api";
import { useToast } from "../../components/common/Toast/useToast";

export default function ArtistDashboard() {
  const [artist, setArtist] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [bio, setBio] = useState("");
  const [startHour, setStartHour] = useState("10:00");
  const [endHour, setEndHour] = useState("19:00");
  const toast = useToast();

  const loadPortal = useCallback(async () => {
    setLoading(true);
    try {
      const res = await get("/artists/me/portal");
      const data = res?.data || {};
      setArtist(data.artist || null);
      setAppointments(data.appointments || []);
      if (data.artist) {
        setBio(data.artist.bio || "");
        setStartHour(data.artist.startHour || "10:00");
        setEndHour(data.artist.endHour || "19:00");
      }
    } catch (err) {
      toast.error(err.message || "Unable to load artist portal.");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadPortal();
  }, [loadPortal]);

  const handleStatusChange = async (appointmentId, status) => {
    try {
      await patch(`/appointments/${appointmentId}/status`, { status });
      toast.success(`Appointment marked ${status.replace(/_/g, " ")}.`);
      loadPortal();
    } catch (err) {
      toast.error(err.message || "Failed to update appointment status.");
    }
  };

  const handleSaveSchedule = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await patch("/artists/me/profile", { bio, startHour, endHour });
      toast.success("Artist profile and working hours updated.");
      loadPortal();
    } catch (err) {
      toast.error(err.message || "Unable to update profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#FAF7F2] dark:bg-[#120E0D] px-4 py-10 text-[#242120] dark:text-[#FAF7F2] sm:px-6">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="border-b border-[#EDE3D8] dark:border-[#362B27] pb-6">
          <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#D9A6A0]">
            Makeup Artist Workspace
          </p>
          <h1 className="font-serif text-3xl font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
            {artist ? artist.name : "Artist Portal"}
          </h1>
        </div>

        {loading ? (
          <div className="h-64 rounded-3xl border border-[#EDE3D8] dark:border-[#362B27] bg-white/60 dark:bg-[#1E1715]/60 animate-pulse" />
        ) : !artist ? (
          <div className="rounded-3xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] p-8 text-center text-sm">
            Your user account is not yet linked to an Artist profile. Ask a Studio Admin to link your account in Admin -&gt; Studio &amp; Bookings.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
            <section className="lg:col-span-8 space-y-4">
              <h2 className="font-serif text-xl font-semibold flex items-center gap-2">
                <FiCalendar className="text-[#D9A6A0]" /> Assigned Appointments ({appointments.length})
              </h2>
              {appointments.length === 0 ? (
                <div className="rounded-2xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] p-8 text-center text-xs text-[#242120]/70 dark:text-[#D6CCC2]">
                  No assigned bookings yet.
                </div>
              ) : (
                appointments.map((apt) => (
                  <div
                    key={apt._id}
                    className="rounded-2xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-mono text-xs font-bold text-[#D9A6A0]">
                          {apt.bookingRef}
                        </span>
                        <h3 className="font-serif text-lg font-semibold">
                          {apt.serviceSnapshot?.name} — {apt.contactName}
                        </h3>
                      </div>
                      <span className="rounded-full border border-[#EDE3D8] dark:border-[#362B27] px-3 py-1 text-[10px] font-bold uppercase tracking-wider">
                        {apt.status.replace(/_/g, " ")}
                      </span>
                    </div>
                    <p className="text-xs text-[#242120]/75 dark:text-[#D6CCC2] flex items-center gap-2">
                      <FiClock className="text-[#D9A6A0]" />
                      {apt.appointmentDate} · {apt.startTime} – {apt.endTime} · {apt.locationType === "home" ? apt.eventAddress : "Studio"}
                    </p>
                    <div className="flex flex-wrap gap-2 pt-2">
                      {["confirmed", "in_progress", "completed", "no_show"].map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => handleStatusChange(apt._id, st)}
                          disabled={apt.status === st}
                          className="rounded-full border border-[#EDE3D8] dark:border-[#362B27] px-3 py-1 text-[11px] font-bold uppercase tracking-wider hover:border-[#D9A6A0] disabled:opacity-40 cursor-pointer"
                        >
                          Mark {st.replace(/_/g, " ")}
                        </button>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </section>

            <aside className="lg:col-span-4 rounded-3xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] p-6 self-start">
              <h2 className="font-serif text-xl font-semibold flex items-center gap-2 mb-4">
                <FiUser className="text-[#D9A6A0]" /> Schedule &amp; Bio
              </h2>
              <form onSubmit={handleSaveSchedule} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase mb-1">Start Hour</label>
                    <input
                      type="time"
                      value={startHour}
                      onChange={(e) => setStartHour(e.target.value)}
                      className="h-10 w-full rounded-xl border border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2] dark:bg-[#120E0D] px-3 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase mb-1">End Hour</label>
                    <input
                      type="time"
                      value={endHour}
                      onChange={(e) => setEndHour(e.target.value)}
                      className="h-10 w-full rounded-xl border border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2] dark:bg-[#120E0D] px-3 text-xs"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase mb-1">Artist Bio</label>
                  <textarea
                    rows={4}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="w-full rounded-xl border border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2] dark:bg-[#120E0D] p-3 text-xs"
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="w-full h-11 rounded-full bg-[#3B2926] dark:bg-[#D9A6A0] text-[#FAF7F2] dark:text-[#120E0D] text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  {savingProfile ? "Saving..." : "Update Schedule"}
                </button>
              </form>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
