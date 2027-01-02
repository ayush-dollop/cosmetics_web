import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight, FiCalendar, FiCheck, FiClock, FiMapPin } from "react-icons/fi";
import { get } from "../../services/api";
import { FALLBACK_IMAGE, resolveImage } from "../../utils/resolveImage";

export default function ServicesPage() {
  const [services, setServices] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    get("/services")
      .then((res) => {
        if (active) setServices(res?.data || []);
      })
      .catch((err) => {
        if (active) setError(err.message || "Unable to load makeup services.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => {
    const unique = [...new Set(services.map((s) => s.category).filter(Boolean))];
    return ["All", ...unique];
  }, [services]);

  const filtered = useMemo(() => {
    if (selectedCategory === "All") return services;
    return services.filter((s) => s.category === selectedCategory);
  }, [services, selectedCategory]);

  return (
    <main className="min-h-screen bg-[#FAF7F2] dark:bg-[#120E0D] text-[#242120] dark:text-[#FAF7F2] py-10 sm:py-14 transition-colors">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12">
        {/* Header */}
        <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between border-b border-[#EDE3D8] dark:border-[#362B27] pb-8">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#D9A6A0] mb-2">
              Lumina Beauty Studio
            </p>
            <h1 className="font-serif text-3xl sm:text-5xl font-semibold tracking-tight text-[#3B2926] dark:text-[#FAF7F2]">
              Makeup Services &amp; Artistry
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[#242120]/75 dark:text-[#D6CCC2]">
              From royal bridal couture to 1-on-1 personal sessions, book certified studio artistry tailored to your skin tone and occasion.
            </p>
          </div>
          <Link
            to="/book"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#3B2926] dark:bg-[#D9A6A0] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-[#FAF7F2] dark:text-[#120E0D] shadow-md transition hover:opacity-95 shrink-0"
          >
            <FiCalendar />
            <span>Book Appointment</span>
          </Link>
        </div>

        {/* Category Filter Pills */}
        <div className="mb-8 flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider transition cursor-pointer ${
                selectedCategory === cat
                  ? "bg-[#3B2926] dark:bg-[#D9A6A0] text-[#FAF7F2] dark:text-[#120E0D]"
                  : "border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] text-[#3B2926] dark:text-[#D6CCC2] hover:border-[#D9A6A0]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="h-[440px] rounded-3xl border border-[#EDE3D8] dark:border-[#362B27] bg-white/60 dark:bg-[#1E1715]/60 animate-pulse"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-rose-200 dark:border-rose-900/50 bg-rose-50 dark:bg-rose-950/30 p-6 text-center text-sm text-rose-700 dark:text-rose-200">
            {error}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-3xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] p-12 text-center">
            <p className="font-serif text-xl text-[#3B2926] dark:text-[#FAF7F2]">
              No services found in this category.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filtered.map((service) => (
              <article
                key={service._id}
                className="group flex flex-col overflow-hidden rounded-3xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[#EDE3D8] dark:bg-[#120E0D]">
                  <img
                    src={resolveImage(service.image)}
                    alt={service.name}
                    onError={(e) => {
                      e.target.src = FALLBACK_IMAGE;
                    }}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute left-4 top-4 rounded-full bg-[#3B2926]/90 dark:bg-[#120E0D]/90 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[#FAF7F2] backdrop-blur-xs">
                    {service.category}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <h2 className="font-serif text-xl font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
                    {service.name}
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-[#242120]/75 dark:text-[#D6CCC2]">
                    {service.description}
                  </p>

                  {Array.isArray(service.inclusions) && service.inclusions.length > 0 && (
                    <ul className="mt-4 space-y-1.5 text-xs text-[#242120]/80 dark:text-[#D6CCC2]">
                      {service.inclusions.slice(0, 3).map((inc, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <FiCheck className="mt-0.5 shrink-0 text-[#D9A6A0]" />
                          <span>{inc}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-[#EDE3D8] dark:border-[#362B27] pt-4 text-xs text-[#242120]/70 dark:text-[#D6CCC2]">
                    <span className="inline-flex items-center gap-1.5">
                      <FiClock className="text-[#D9A6A0]" />
                      {service.durationMinutes} mins
                    </span>
                    <span className="inline-flex items-center gap-1.5 capitalize">
                      <FiMapPin className="text-[#D9A6A0]" />
                      {(service.locationsAllowed || ["studio"]).join(" / ")}
                    </span>
                  </div>

                  <div className="mt-auto pt-5 flex items-center justify-between gap-3">
                    <div>
                      <span className="block text-[10px] uppercase tracking-wider text-[#242120]/55 dark:text-[#9E9188]">
                        Starting at
                      </span>
                      <strong className="font-serif text-xl text-[#3B2926] dark:text-[#D9A6A0]">
                        ₹{Number(service.price || 0).toLocaleString("en-IN")}
                      </strong>
                    </div>

                    <Link
                      to={`/book?service=${service._id}`}
                      className="inline-flex items-center gap-2 rounded-full bg-[#3B2926] dark:bg-[#D9A6A0] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#FAF7F2] dark:text-[#120E0D] transition hover:opacity-90"
                    >
                      <span>Book Now</span>
                      <FiArrowRight />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
