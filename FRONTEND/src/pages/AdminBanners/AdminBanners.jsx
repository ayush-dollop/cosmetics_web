import { useState, useEffect } from "react";
import {
  FiPlus,
  FiTrash2,
  FiRefreshCw,
  FiCheckCircle,
  FiExternalLink,
} from "react-icons/fi";
import { get, post, del } from "../../services/api";
import CustomSelect from "../../components/common/CustomSelect/CustomSelect";
import { useConfirm } from "../../components/common/ConfirmModal/useConfirm";

export default function AdminBanners() {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const confirm = useConfirm();

  // Banner Form State
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [badge, setBadge] = useState("");
  const [image, setImage] = useState("");
  const [link, setLink] = useState("/products");
  const [position, setPosition] = useState("hero");
  const [submitting, setSubmitting] = useState(false);

  const fetchBanners = async () => {
    try {
      setLoading(true);
      const res = await get("/banners/admin/all");
      const list = res?.data || res || [];
      setBanners(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBanners();
  }, []);

  const handleCreateBanner = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await post("/banners/admin", {
        title,
        subtitle,
        badge,
        image,
        link,
        position,
      });

      setToastMessage("Homepage banner published successfully!");
      setTimeout(() => setToastMessage(""), 4000);
      setShowModal(false);
      setTitle("");
      setSubtitle("");
      setBadge("");
      setImage("");
      await fetchBanners();
    } catch (err) {
      alert(err.message || "Failed to create banner");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteBanner = async (id, bannerTitle) => {
    const confirmed = await confirm({
      title: "Delete Banner?",
      message: `Permanently remove banner "${bannerTitle}" from the homepage CMS?`,
      confirmText: "Delete Banner",
      variant: "danger",
    });
    if (!confirmed) return;

    try {
      await del(`/banners/admin/${id}`);
      setToastMessage("Banner removed.");
      setTimeout(() => setToastMessage(""), 4000);
      await fetchBanners();
    } catch (err) {
      alert(err.message || "Failed to delete banner");
    }
  };

  return (
    <div className="space-y-6">
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 flex items-center gap-2 px-4 py-2.5 bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-medium text-xs rounded-lg shadow-lg">
          <FiCheckCircle className="text-emerald-500" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Homepage CMS & Storefront Banners
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Publish seasonal promotional graphics, hero carousel slides, and announcement strips.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchBanners}
            className="p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition"
          >
            <FiRefreshCw className={loading ? "animate-spin" : ""} />
          </button>
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-900 text-white dark:bg-white dark:text-slate-900 hover:opacity-90 transition shadow-sm"
          >
            <FiPlus />
            New Banner
          </button>
        </div>
      </div>

      {/* Banner Cards Grid */}
      {loading ? (
        <div className="py-12 text-center text-xs text-slate-400">Loading storefront banners...</div>
      ) : banners.length === 0 ? (
        <div className="py-12 text-center text-xs text-slate-400 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 p-8">
          No banners configured in the CMS yet. Click "New Banner" to upload one!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {banners.map((b) => (
            <div
              key={b._id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm flex flex-col justify-between"
            >
              <div className="relative h-44 bg-slate-100 dark:bg-slate-800">
                <img
                  src={b.image}
                  alt={b.title}
                  className="w-full h-full object-cover"
                />
                {b.badge && (
                  <span className="absolute top-3 left-3 px-2 py-0.5 rounded text-[10px] font-bold bg-rose-600 text-white uppercase tracking-wider">
                    {b.badge}
                  </span>
                )}
                <span className="absolute top-3 right-3 px-2 py-0.5 rounded text-[10px] font-semibold bg-black/60 text-white backdrop-blur-sm uppercase">
                  {b.position}
                </span>
              </div>

              <div className="p-4 flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">{b.title}</h4>
                  {b.subtitle && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {b.subtitle}
                    </p>
                  )}
                  <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-1 font-mono">
                    <FiExternalLink />
                    <span>{b.link}</span>
                  </div>
                </div>

                <button
                  onClick={() => handleDeleteBanner(b._id, b.title)}
                  className="p-2 rounded text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                  title="Delete banner"
                >
                  <FiTrash2 />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Upload Homepage Banner
            </h3>

            <form onSubmit={handleCreateBanner} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Banner Headline
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Glowing Radiance Monsoon Sale"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Subtitle
                </label>
                <input
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="e.g. Up to 40% OFF on premium foundation & serums"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Promo Badge
                  </label>
                  <input
                    type="text"
                    value={badge}
                    onChange={(e) => setBadge(e.target.value)}
                    placeholder="e.g. LIMITED TIME"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Position
                  </label>
                  <CustomSelect
                    ariaLabel="Select Banner Position"
                    value={position}
                    onChange={setPosition}
                    options={[
                      { value: "hero", label: "Hero Main Carousel" },
                      { value: "promo_strip", label: "Mid-Page Promo Strip" },
                      { value: "trending", label: "Trending Category Banner" },
                    ]}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Image URL
                </label>
                <input
                  type="url"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Click Target Link
                </label>
                <input
                  type="text"
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                  placeholder="/products or /category/skincare"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 text-white dark:bg-white dark:text-slate-900 hover:opacity-90 disabled:opacity-50"
                >
                  {submitting ? "Publishing..." : "Publish Banner"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

