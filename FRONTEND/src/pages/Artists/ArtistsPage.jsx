import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiCalendar, FiMapPin, FiStar, FiX } from "react-icons/fi";
import { get } from "../../services/api";
import { FALLBACK_IMAGE, resolveImage } from "../../utils/resolveImage";

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function ArtistsPage() {
  const [artists, setArtists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedArtist, setSelectedArtist] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    get("/artists")
      .then((res) => {
        if (active) setArtists(res?.data || []);
      })
      .catch((err) => {
        if (active) setError(err.message || "Unable to load studio artists.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="min-h-screen bg-[#FAF7F2] dark:bg-[#120E0D] text-[#242120] dark:text-[#FAF7F2] py-10 sm:py-14 transition-colors">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12">
        <div className="mb-10 border-b border-[#EDE3D8] dark:border-[#362B27] pb-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#D9A6A0] mb-2">
            Certified Artistry Collective
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-semibold tracking-tight text-[#3B2926] dark:text-[#FAF7F2]">
            Our Makeup Artists
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#242120]/75 dark:text-[#D6CCC2]">
            Explore verified studio portfolios, specializations, and live booking availability. Profiles marked &ldquo;Sample Artist&rdquo; represent demonstration roster entries.
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-[440px] rounded-3xl border border-[#EDE3D8] dark:border-[#362B27] bg-white/60 dark:bg-[#1E1715]/60 animate-pulse"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 dark:bg-rose-950/30 p-6 text-center text-sm text-rose-700 dark:text-rose-200">
            {error}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {artists.map((artist) => (
              <article
                key={artist._id}
                className="group flex flex-col overflow-hidden rounded-3xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="relative aspect-[4/4.2] overflow-hidden bg-[#EDE3D8] dark:bg-[#120E0D]">
                  <img
                    src={resolveImage(artist.profileImage)}
                    alt={artist.name}
                    onError={(e) => {
                      e.target.src = FALLBACK_IMAGE;
                    }}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-white/92 dark:bg-[#1E1715]/92 px-3 py-1 text-xs font-bold text-[#3B2926] dark:text-[#FAF7F2] shadow-sm">
                    <FiStar className="text-[#D9A6A0] fill-[#D9A6A0]" />
                    <span>{Number(artist.rating || 4.9).toFixed(1)}</span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#D9A6A0]">
                    {artist.specialty} · {artist.experienceYears}+ Yrs Exp
                  </span>
                  <h2 className="mt-1 font-serif text-xl font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
                    {artist.name}
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-[#242120]/75 dark:text-[#D6CCC2]">
                    {artist.bio}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5 text-[10px]">
                    {(artist.workingDays || []).map((d) => (
                      <span
                        key={d}
                        className="rounded-md bg-[#FAF7F2] dark:bg-[#120E0D] border border-[#EDE3D8] dark:border-[#362B27] px-2 py-0.5 font-semibold text-[#3B2926] dark:text-[#D6CCC2]"
                      >
                        {DAY_NAMES[d]}
                      </span>
                    ))}
                  </div>

                  <div className="mt-auto pt-5 flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setSelectedArtist(artist)}
                      className="flex-1 rounded-full border border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2] dark:bg-[#120E0D] py-2.5 text-xs font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2] hover:border-[#D9A6A0] transition cursor-pointer"
                    >
                      Portfolio
                    </button>
                    <Link
                      to={`/book?artist=${artist._id}`}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#3B2926] dark:bg-[#D9A6A0] py-2.5 text-xs font-bold uppercase tracking-wider text-[#FAF7F2] dark:text-[#120E0D] hover:opacity-90 transition"
                    >
                      <FiCalendar />
                      <span>Book</span>
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Portfolio Modal */}
      {selectedArtist && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] p-6 sm:p-8 shadow-2xl">
            <button
              type="button"
              onClick={() => setSelectedArtist(null)}
              aria-label="Close portfolio"
              className="absolute right-5 top-5 rounded-full p-2 text-[#242120]/60 dark:text-[#D6CCC2] hover:bg-[#FAF7F2] dark:hover:bg-[#2B221F] cursor-pointer"
            >
              <FiX className="text-lg" />
            </button>

            <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#D9A6A0]">
              {selectedArtist.specialty}
            </span>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
              {selectedArtist.name}
            </h2>
            <p className="mt-2 text-xs text-[#242120]/75 dark:text-[#D6CCC2]">
              {selectedArtist.bio}
            </p>
            <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#3B2926] dark:text-[#D9A6A0]">
              <FiMapPin />
              Locations: {(selectedArtist.serviceLocations || ["studio"]).join(" / ")} · {selectedArtist.startHour} – {selectedArtist.endHour}
            </p>

            {selectedArtist.portfolioImages?.length > 0 && (
              <div className="mt-5 grid grid-cols-2 gap-3">
                {selectedArtist.portfolioImages.map((img, i) => (
                  <img
                    key={i}
                    src={resolveImage(img)}
                    alt={`${selectedArtist.name} look ${i + 1}`}
                    onError={(e) => {
                      e.target.src = FALLBACK_IMAGE;
                    }}
                    className="aspect-square w-full rounded-2xl object-cover bg-[#FAF7F2] dark:bg-[#120E0D]"
                  />
                ))}
              </div>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelectedArtist(null)}
                className="rounded-full border border-[#EDE3D8] dark:border-[#362B27] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2] cursor-pointer"
              >
                Close
              </button>
              <Link
                to={`/book?artist=${selectedArtist._id}`}
                onClick={() => setSelectedArtist(null)}
                className="rounded-full bg-[#3B2926] dark:bg-[#D9A6A0] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-[#FAF7F2] dark:text-[#120E0D]"
              >
                Book Appointment
              </Link>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
