import { useEffect, useMemo, useState } from "react";
import { FiBookOpen, FiClock, FiX } from "react-icons/fi";
import { get } from "../../services/api";
import { FALLBACK_IMAGE, resolveImage } from "../../utils/resolveImage";

export default function JournalPage() {
  const [articles, setArticles] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [activeArticle, setActiveArticle] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    get("/journal")
      .then((res) => {
        if (active) setArticles(res?.data || []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(
    () => ["All", ...new Set(articles.map((a) => a.category).filter(Boolean))],
    [articles],
  );

  const visible = useMemo(() => {
    if (selectedCategory === "All") return articles;
    return articles.filter((a) => a.category === selectedCategory);
  }, [articles, selectedCategory]);

  return (
    <main className="min-h-screen bg-[#FAF7F2] dark:bg-[#120E0D] text-[#242120] dark:text-[#FAF7F2] py-10 sm:py-14 transition-colors">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12">
        <div className="mb-10 border-b border-[#EDE3D8] dark:border-[#362B27] pb-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#D9A6A0] mb-2">
            Editorial &amp; Tutorials
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-semibold tracking-tight text-[#3B2926] dark:text-[#FAF7F2]">
            The Lumina Beauty Journal
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#242120]/75 dark:text-[#D6CCC2]">
            Skincare science, bridal preparation timelines, shade-matching tutorials, and backstage studio notes.
          </p>
        </div>

        <div className="mb-8 flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider transition cursor-pointer ${
                selectedCategory === cat
                  ? "bg-[#3B2926] dark:bg-[#D9A6A0] text-[#FAF7F2] dark:text-[#120E0D]"
                  : "border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] text-[#3B2926] dark:text-[#D6CCC2]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-96 rounded-3xl border border-[#EDE3D8] dark:border-[#362B27] bg-white/60 dark:bg-[#1E1715]/60 animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {visible.map((article) => (
              <article
                key={article._id}
                onClick={() => setActiveArticle(article)}
                className="group cursor-pointer overflow-hidden rounded-3xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] shadow-xs transition-all hover:-translate-y-1 hover:shadow-xl flex flex-col"
              >
                <div className="aspect-[16/10] overflow-hidden bg-[#EDE3D8] dark:bg-[#120E0D]">
                  <img
                    src={resolveImage(article.coverImage)}
                    alt={article.title}
                    onError={(e) => {
                      e.target.src = FALLBACK_IMAGE;
                    }}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[#D9A6A0]">
                    <span>{article.category}</span>
                    <span className="inline-flex items-center gap-1 text-[#242120]/60 dark:text-[#9E9188]">
                      <FiClock /> {article.readTimeMinutes || 4} min read
                    </span>
                  </div>
                  <h2 className="mt-2 font-serif text-xl font-semibold text-[#3B2926] dark:text-[#FAF7F2] group-hover:text-[#D9A6A0] transition">
                    {article.title}
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-[#242120]/75 dark:text-[#D6CCC2]">
                    {article.excerpt}
                  </p>
                  <span className="mt-auto pt-4 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#D9A6A0]">
                    <FiBookOpen /> Read Article
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {activeArticle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <article className="relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] p-6 sm:p-8 shadow-2xl">
            <button
              type="button"
              onClick={() => setActiveArticle(null)}
              aria-label="Close article"
              className="absolute right-5 top-5 rounded-full p-2 text-[#242120]/60 dark:text-[#D6CCC2] hover:bg-[#FAF7F2] dark:hover:bg-[#2B221F] cursor-pointer"
            >
              <FiX className="text-lg" />
            </button>
            <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#D9A6A0]">
              {activeArticle.category} · {activeArticle.authorName}
            </span>
            <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
              {activeArticle.title}
            </h2>
            <img
              src={resolveImage(activeArticle.coverImage)}
              alt={activeArticle.title}
              className="my-5 aspect-[16/9] w-full rounded-2xl object-cover"
            />
            <div className="space-y-4 text-sm leading-relaxed text-[#242120]/85 dark:text-[#D6CCC2] whitespace-pre-line">
              {activeArticle.content}
            </div>
          </article>
        </div>
      )}
    </main>
  );
}
