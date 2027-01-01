import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getProducts } from "../../../../services/productService.js";
import LuxuryProductCard from "../../../../components/common/LuxuryProductCard/LuxuryProductCard.jsx";

const COLLECTIONS = [
  {
    id: "radiance",
    label: "The Radiance Ritual",
    tagline: "Dewy liquid blushes, silky highlighters & multi-depth hydration elixirs",
    categoryFilter: "Blush",
  },
  {
    id: "lips",
    label: "The Velvet Lip Suite",
    tagline: "Hydrating lip glow balms, iconic ruby mattes & berry overnight masks",
    categoryFilter: "Lip Care",
  },
  {
    id: "fragrance",
    label: "Haute Fragrance & Body",
    tagline: "Moroccan orange blossoms, wild orchids & Brazilian pistachio creams",
    categoryFilter: "Perfume",
  },
];

export default function FeaturedCollectionSection() {
  const [activeTab, setActiveTab] = useState(COLLECTIONS[0].id);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const selected = COLLECTIONS.find((c) => c.id === activeTab);
    const searchCat = selected?.categoryFilter || "Blush";

    getProducts({ category: searchCat, limit: 4 })
      .then((res) => {
        let list = res?.data?.products || res?.data || res?.products || [];
        if (list.length === 0) {
          // If category filter returned empty, fetch top 4 items
          return getProducts({ limit: 4 });
        }
        return { data: list };
      })
      .then((res) => {
        const finalList = res?.data?.products || res?.data || res?.products || [];
        if (active) setProducts(finalList.slice(0, 4));
      })
      .catch(() => {
        if (active) setProducts([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [activeTab]);

  const currentCollection = COLLECTIONS.find((c) => c.id === activeTab);

  return (
    <section id="featured-collection" className="bg-white dark:bg-[#181210] py-16 md:py-24 transition-colors">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12">
        {/* Section Header */}
        <div className="flex flex-col items-center text-center">
          <span className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#D9A6A0]">
            The Curated Suites
          </span>
          <h2 className="mt-2 font-serif text-3xl font-normal tracking-tight text-[#3B2926] dark:text-[#FAF7F2] sm:text-4xl md:text-5xl">
            Featured Collections
          </h2>
          <p className="mt-3 max-w-xl text-sm text-[#242120]/75 dark:text-[#D6CCC2] sm:text-base">
            {currentCollection?.tagline}
          </p>

          {/* Interactive Editorial Tabs */}
          <div className="mt-8 flex flex-wrap justify-center gap-2 border-b border-[#EDE3D8] dark:border-[#362B27] pb-4 sm:gap-3">
            {COLLECTIONS.map((tab) => {
              const isActive = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-full px-5 py-2.5 text-xs font-bold uppercase tracking-wider transition-all duration-200 ${
                    isActive
                      ? "bg-[#3B2926] dark:bg-[#D9A6A0] text-[#FAF7F2] dark:text-[#120E0D] shadow-sm"
                      : "bg-[#FAF7F2] dark:bg-[#1E1715] text-[#3B2926] dark:text-[#FAF7F2] hover:bg-[#EDE3D8] dark:hover:bg-[#2B221F]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Product Grid */}
        <div className="mt-12">
          {loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[...Array(4)].map((_, i) => (
                <div
                  key={i}
                  className="animate-pulse rounded-2xl border border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2] dark:bg-[#1E1715] p-5 shadow-sm"
                >
                  <div className="aspect-square w-full rounded-xl bg-[#EDE3D8]/60 dark:bg-[#2B221F]" />
                  <div className="mt-4 h-3 w-1/3 rounded bg-[#EDE3D8] dark:bg-[#2B221F]" />
                  <div className="mt-2 h-4 w-4/5 rounded bg-[#EDE3D8] dark:bg-[#2B221F]" />
                  <div className="mt-4 h-5 w-1/2 rounded bg-[#EDE3D8] dark:bg-[#2B221F]" />
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-2xl border border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2] dark:bg-[#1E1715] p-12 text-center text-[#242120] dark:text-[#D6CCC2]">
              <p className="font-serif">Curating selected collection pieces...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {products.map((product) => (
                <LuxuryProductCard
                  key={product._id || product.id}
                  product={product}
                  badgeText="Curated"
                />
              ))}
            </div>
          )}
        </div>

        {/* Bottom Explore Link */}
        <div className="mt-12 text-center">
          <Link
            to="/products"
            className="inline-flex items-center gap-2 rounded-full border border-[#3B2926]/30 dark:border-[#D9A6A0]/40 bg-transparent px-8 py-3 text-xs font-bold uppercase tracking-[0.16em] text-[#3B2926] dark:text-[#FAF7F2] transition hover:border-[#3B2926] hover:bg-[#3B2926] hover:text-[#FAF7F2] dark:hover:bg-[#D9A6A0] dark:hover:text-[#120E0D]"
          >
            Explore Complete Wardrobe
          </Link>
        </div>
      </div>
    </section>
  );
}

