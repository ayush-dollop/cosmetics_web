import { useCallback, useEffect, useState } from "react";
import { FiBookOpen, FiCalendar, FiScissors, FiStar, FiTrash2, FiUsers } from "react-icons/fi";
import { del, get, patch, post } from "../../services/api";
import { useToast } from "../../components/common/Toast/useToast";
import { useConfirm } from "../../components/common/ConfirmModal/useConfirm";

const TABS = [
  { id: "appointments", label: "Appointments", icon: FiCalendar },
  { id: "services", label: "Makeup Services", icon: FiScissors },
  { id: "artists", label: "Artists Roster", icon: FiUsers },
  { id: "journal", label: "Beauty Journal CMS", icon: FiBookOpen },
  { id: "reviews", label: "Reviews Moderation", icon: FiStar },
];

export default function AdminStudioManager() {
  const [tab, setTab] = useState("appointments");
  const [appointments, setAppointments] = useState([]);
  const [services, setServices] = useState([]);
  const [artists, setArtists] = useState([]);
  const [articles, setArticles] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();
  const confirm = useConfirm();

  // Quick add service form
  const [serviceForm, setServiceForm] = useState({
    name: "",
    category: "Bridal",
    price: "",
    durationMinutes: "60",
    description: "",
  });

  // Quick add artist form
  const [artistForm, setArtistForm] = useState({
    name: "",
    specialty: "Bridal & Editorial",
    experienceYears: "4",
    bio: "",
    startHour: "10:00",
    endHour: "19:00",
    portfolioImage:
      "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=800&h=800&fit=crop",
  });

  // Quick add article form
  const [articleForm, setArticleForm] = useState({
    title: "",
    category: "Skincare Science",
    excerpt: "",
    content: "",
    coverImage:
      "https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=1100&h=750&fit=crop",
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [aptRes, srvRes, artRes, jrnRes, revRes] = await Promise.all([
        get("/appointments/admin/all"),
        get("/services/admin/all"),
        get("/artists/admin/all"),
        get("/journal/admin/all"),
        get("/reviews/admin/all"),
      ]);
      setAppointments(aptRes?.data || []);
      setServices(srvRes?.data || []);
      setArtists(artRes?.data || []);
      setArticles(jrnRes?.data || []);
      setReviews(revRes?.data || []);
    } catch (err) {
      toast.error(err.message || "Unable to load studio records.");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const updateAppointmentStatus = async (id, status) => {
    try {
      await patch(`/appointments/${id}/status`, { status });
      toast.success(`Appointment marked ${status}.`);
      loadAll();
    } catch (err) {
      toast.error(err.message || "Unable to update appointment.");
    }
  };

  const toggleServiceActive = async (service) => {
    try {
      await patch(`/services/${service._id}`, { isActive: !service.isActive });
      toast.success("Service visibility updated.");
      loadAll();
    } catch (err) {
      toast.error(err.message || "Unable to update service.");
    }
  };

  const toggleArtistApproved = async (artist) => {
    try {
      await patch(`/artists/${artist._id}`, { isApproved: !artist.isApproved });
      toast.success("Artist approval updated.");
      loadAll();
    } catch (err) {
      toast.error(err.message || "Unable to update artist.");
    }
  };

  const handleCreateService = async (e) => {
    e.preventDefault();
    try {
      await post("/services", {
        ...serviceForm,
        price: Number(serviceForm.price),
        durationMinutes: Number(serviceForm.durationMinutes) || 60,
        isActive: true,
      });
      toast.success("Makeup service added to studio menu.");
      setServiceForm({
        name: "",
        category: "Bridal",
        price: "",
        durationMinutes: "60",
        description: "",
      });
      loadAll();
    } catch (err) {
      toast.error(err.message || "Unable to create service.");
    }
  };

  const handleCreateArtist = async (e) => {
    e.preventDefault();
    try {
      await post("/artists", {
        ...artistForm,
        experienceYears: Number(artistForm.experienceYears) || 1,
        isApproved: true,
      });
      toast.success("Makeup artist added to roster.");
      setArtistForm((p) => ({
        ...p,
        name: "",
        bio: "",
      }));
      loadAll();
    } catch (err) {
      toast.error(err.message || "Unable to add artist.");
    }
  };

  const handleDeleteReview = async (id) => {
    const confirmed = await confirm({
      title: "Remove Customer Review?",
      message: "Permanently remove this customer review? This action cannot be undone.",
      confirmText: "Remove Review",
      variant: "danger",
    });
    if (!confirmed) return;
    try {
      await del(`/reviews/${id}`);
      toast.success("Review removed.");
      loadAll();
    } catch (err) {
      toast.error(err.message || "Unable to remove review.");
    }
  };

  const handlePublishArticle = async (e) => {
    e.preventDefault();
    try {
      await post("/journal", { ...articleForm, status: "published" });
      toast.success("Beauty Journal article published.");
      setArticleForm((p) => ({ ...p, title: "", excerpt: "", content: "" }));
      loadAll();
    } catch (err) {
      toast.error(err.message || "Unable to publish article.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">
            Studio, Bookings &amp; Journal CMS
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Manage makeup appointments, service catalog, artist roster, and editorial articles.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        {TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${
                tab === t.id
                  ? "bg-slate-900 text-white dark:bg-rose-600"
                  : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800"
              }`}
            >
              <Icon />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="py-16 text-center text-xs text-slate-400">
          Loading studio records...
        </div>
      ) : tab === "appointments" ? (
        <div className="space-y-3">
          {appointments.length === 0 ? (
            <p className="text-xs text-slate-500">No appointments booked yet.</p>
          ) : (
            appointments.map((apt) => (
              <div
                key={apt._id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-rose-600">{apt.bookingRef}</span>
                    <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-[10px] font-bold uppercase">
                      {apt.status}
                    </span>
                  </div>
                  <p className="font-semibold text-sm text-slate-900 dark:text-white">
                    {apt.serviceSnapshot?.name} · {apt.artistSnapshot?.name}
                  </p>
                  <p className="text-slate-500">
                    Client: {apt.contactName} ({apt.contactPhone}) · {apt.appointmentDate} at {apt.startTime}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {["confirmed", "in_progress", "completed", "rejected", "cancelled"].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => updateAppointmentStatus(apt._id, st)}
                      className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-[11px] font-semibold capitalize hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      {st.replace(/_/g, " ")}
                    </button>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      ) : tab === "services" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleCreateService}
            className="lg:col-span-4 rounded-2xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] p-5 space-y-3 h-fit"
          >
            <h3 className="font-serif font-semibold text-sm text-[#3B2926] dark:text-[#FAF7F2]">
              Add Makeup Service
            </h3>
            <input
              type="text"
              required
              placeholder="Service Title (e.g. HD Bridal Glam)"
              value={serviceForm.name}
              onChange={(e) => setServiceForm((p) => ({ ...p, name: e.target.value }))}
              className="h-10 w-full rounded-xl border border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2] dark:bg-[#120E0D] px-3 text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                placeholder="Category"
                value={serviceForm.category}
                onChange={(e) => setServiceForm((p) => ({ ...p, category: e.target.value }))}
                className="h-10 w-full rounded-xl border border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2] dark:bg-[#120E0D] px-3 text-xs"
              />
              <input
                type="number"
                required
                min="0"
                placeholder="Price (₹)"
                value={serviceForm.price}
                onChange={(e) => setServiceForm((p) => ({ ...p, price: e.target.value }))}
                className="h-10 w-full rounded-xl border border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2] dark:bg-[#120E0D] px-3 text-xs"
              />
            </div>
            <input
              type="number"
              min="15"
              placeholder="Duration (minutes)"
              value={serviceForm.durationMinutes}
              onChange={(e) => setServiceForm((p) => ({ ...p, durationMinutes: e.target.value }))}
              className="h-10 w-full rounded-xl border border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2] dark:bg-[#120E0D] px-3 text-xs"
            />
            <textarea
              rows={3}
              required
              placeholder="Service description & ritual highlights"
              value={serviceForm.description}
              onChange={(e) => setServiceForm((p) => ({ ...p, description: e.target.value }))}
              className="w-full rounded-xl border border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2] dark:bg-[#120E0D] p-3 text-xs"
            />
            <button
              type="submit"
              className="w-full h-10 rounded-xl bg-[#3B2926] dark:bg-[#D9A6A0] text-white dark:text-[#120E0D] text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              Create Service
            </button>
          </form>

          <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-4 h-fit">
            {services.map((srv) => (
              <div
                key={srv._id}
                className="rounded-2xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] p-4 flex items-center justify-between gap-4"
              >
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#D9A6A0]">{srv.category}</span>
                  <h3 className="font-semibold text-sm text-[#3B2926] dark:text-[#FAF7F2]">{srv.name}</h3>
                  <p className="text-xs text-[#242120]/60 dark:text-[#D6CCC2]">
                    ₹{Number(srv.price).toLocaleString("en-IN")} · {srv.durationMinutes} mins
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleServiceActive(srv)}
                  className={`rounded-full px-3 py-1 text-xs font-bold cursor-pointer ${
                    srv.isActive
                      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                      : "bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                  }`}
                >
                  {srv.isActive ? "Active" : "Inactive"}
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : tab === "artists" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleCreateArtist}
            className="lg:col-span-4 rounded-2xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] p-5 space-y-3 h-fit"
          >
            <h3 className="font-serif font-semibold text-sm text-[#3B2926] dark:text-[#FAF7F2]">
              Add Studio Artist
            </h3>
            <input
              type="text"
              required
              placeholder="Artist Full Name"
              value={artistForm.name}
              onChange={(e) => setArtistForm((p) => ({ ...p, name: e.target.value }))}
              className="h-10 w-full rounded-xl border border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2] dark:bg-[#120E0D] px-3 text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                placeholder="Specialty"
                value={artistForm.specialty}
                onChange={(e) => setArtistForm((p) => ({ ...p, specialty: e.target.value }))}
                className="h-10 w-full rounded-xl border border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2] dark:bg-[#120E0D] px-3 text-xs"
              />
              <input
                type="number"
                min="0"
                placeholder="Exp (yrs)"
                value={artistForm.experienceYears}
                onChange={(e) => setArtistForm((p) => ({ ...p, experienceYears: e.target.value }))}
                className="h-10 w-full rounded-xl border border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2] dark:bg-[#120E0D] px-3 text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="Start (10:00)"
                value={artistForm.startHour}
                onChange={(e) => setArtistForm((p) => ({ ...p, startHour: e.target.value }))}
                className="h-10 w-full rounded-xl border border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2] dark:bg-[#120E0D] px-3 text-xs"
              />
              <input
                type="text"
                placeholder="End (19:00)"
                value={artistForm.endHour}
                onChange={(e) => setArtistForm((p) => ({ ...p, endHour: e.target.value }))}
                className="h-10 w-full rounded-xl border border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2] dark:bg-[#120E0D] px-3 text-xs"
              />
            </div>
            <textarea
              rows={3}
              required
              placeholder="Artist bio & signature aesthetic"
              value={artistForm.bio}
              onChange={(e) => setArtistForm((p) => ({ ...p, bio: e.target.value }))}
              className="w-full rounded-xl border border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2] dark:bg-[#120E0D] p-3 text-xs"
            />
            <button
              type="submit"
              className="w-full h-10 rounded-xl bg-[#3B2926] dark:bg-[#D9A6A0] text-white dark:text-[#120E0D] text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              Add Artist
            </button>
          </form>

          <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-4 h-fit">
            {artists.map((art) => (
              <div
                key={art._id}
                className="rounded-2xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] p-4 flex items-center justify-between gap-4"
              >
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#D9A6A0]">{art.specialty}</span>
                  <h3 className="font-semibold text-sm text-[#3B2926] dark:text-[#FAF7F2]">{art.name}</h3>
                  <p className="text-xs text-[#242120]/60 dark:text-[#D6CCC2]">
                    {art.experienceYears} yrs · {art.startHour}–{art.endHour}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleArtistApproved(art)}
                  className={`rounded-full px-3 py-1 text-xs font-bold cursor-pointer ${
                    art.isApproved
                      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                      : "bg-amber-100 text-amber-700"
                  }`}
                >
                  {art.isApproved ? "Approved" : "Pending"}
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : tab === "reviews" ? (
        <div className="space-y-3">
          {reviews.length === 0 ? (
            <div className="rounded-2xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] p-8 text-center text-xs text-[#242120]/60 dark:text-[#D6CCC2]">
              No customer product reviews submitted yet.
            </div>
          ) : (
            reviews.map((rev) => (
              <div
                key={rev._id}
                className="rounded-2xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold text-[#3B2926] dark:text-[#FAF7F2]">
                      {rev.user?.name || "Customer"}
                    </span>
                    <span className="text-[11px] text-[#242120]/50 dark:text-[#9E9188]">
                      on {rev.product?.name || "Product"}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-300 text-[10px] font-bold">
                      ★ {rev.rating}/5
                    </span>
                  </div>
                  <p className="text-xs text-[#242120]/80 dark:text-[#D6CCC2]">
                    {rev.comment}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteReview(rev._id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-xs font-semibold cursor-pointer shrink-0"
                >
                  <FiTrash2 /> Remove
                </button>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handlePublishArticle}
            className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
          >
            <h3 className="font-semibold text-sm text-slate-900 dark:text-white">
              Publish Beauty Journal Article
            </h3>
            <input
              type="text"
              required
              placeholder="Article Title"
              value={articleForm.title}
              onChange={(e) => setArticleForm((p) => ({ ...p, title: e.target.value }))}
              className="h-10 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-xs"
            />
            <input
              type="text"
              required
              placeholder="Short Excerpt"
              value={articleForm.excerpt}
              onChange={(e) => setArticleForm((p) => ({ ...p, excerpt: e.target.value }))}
              className="h-10 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-xs"
            />
            <textarea
              required
              rows={4}
              placeholder="Full Article Content"
              value={articleForm.content}
              onChange={(e) => setArticleForm((p) => ({ ...p, content: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-3 text-xs"
            />
            <button
              type="submit"
              className="w-full h-10 rounded-xl bg-slate-900 dark:bg-rose-600 text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              Publish Article
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {articles.map((a) => (
              <div
                key={a._id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4"
              >
                <span className="text-[10px] font-bold uppercase text-rose-600">
                  {a.category} · {a.status}
                </span>
                <h4 className="font-semibold text-sm text-slate-900 dark:text-white">{a.title}</h4>
                <p className="text-xs text-slate-500 mt-1">{a.excerpt}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
