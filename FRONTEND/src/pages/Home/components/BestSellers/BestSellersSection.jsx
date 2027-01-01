import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getProducts } from "../../../../services/productService.js";
import LuxuryProductCard from "../../../../components/common/LuxuryProductCard/LuxuryProductCard.jsx";

export default function BestSellersSection() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchBestSellers = () => {
    setLoading(true);
    setError("");
    getProducts({ limit: 8, sort: "rating" })
      .then((res) => {
        const list = res?.data?.products || res?.data || res?.products || [];
        setProducts(list);
      })
      .catch((err) => {
        setError(err.message || "Unable to load best selling products.");
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchBestSellers();
  }, []);

  return (
    <section className="bg-[#FAF7F2] dark:bg-[#120E0D] py-16 md:py-24 border-t border-[#EDE3D8] dark:border-[#362B27] transition-colors">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12">
        {/* Section Header */}
        <div className="mb-12 flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div className="max-w-xl">
            <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#D9A6A0]">
              Most Loved Icons
            </span>
            <h2 className="mt-2 font-serif text-3xl font-normal tracking-tight text-[#3B2926] dark:text-[#FAF7F2] sm:text-4xl md:text-5xl">
              Best Sellers
            </h2>
            <p className="mt-2 text-sm text-[#242120]/75 dark:text-[#D6CCC2] sm:text-base">
              The coveted staples our discerning community reaches for every single day.
            </p>
          </div>

          <Link
            to="/products?sort=rating"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#3B2926] dark:text-[#FAF7F2] underline underline-offset-8 transition-colors hover:text-[#D9A6A0]"
          >
            <span>Explore All Best Sellers</span>
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </Link>
        </div>

        {/* Content State */}
        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="animate-pulse rounded-2xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] p-5 shadow-sm"
              >
                <div className="aspect-square w-full rounded-xl bg-[#EDE3D8]/60 dark:bg-[#2B221F]" />
                <div className="mt-4 h-3 w-1/3 rounded bg-[#EDE3D8] dark:bg-[#2B221F]" />
                <div className="mt-2 h-4 w-4/5 rounded bg-[#EDE3D8] dark:bg-[#2B221F]" />
                <div className="mt-4 h-5 w-1/2 rounded bg-[#EDE3D8] dark:bg-[#2B221F]" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-rose-200 dark:border-rose-900/50 bg-rose-50 dark:bg-rose-950/30 p-8 text-center text-[#3B2926] dark:text-rose-200">
            <p className="text-sm font-medium">{error}</p>
            <button
              onClick={fetchBestSellers}
              className="mt-4 rounded-full bg-[#3B2926] dark:bg-[#D9A6A0] px-6 py-2 text-xs font-bold uppercase tracking-wider text-[#FAF7F2] dark:text-[#120E0D] transition hover:opacity-90"
            >
              Retry
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-2xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] p-12 text-center text-[#242120] dark:text-[#D6CCC2]">
            <p className="text-base font-serif">Curating luxury best sellers collection...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.slice(0, 8).map((product) => (
              <LuxuryProductCard
                key={product._id || product.id}
                product={product}
                badgeText="Best Seller"
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

