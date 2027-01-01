import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { get } from "../../../../services/api";
import { getProducts } from "../../../../services/productService";
import LuxuryProductCard from "../../../../components/common/LuxuryProductCard/LuxuryProductCard.jsx";

const CATEGORY_SHOWCASE = [
  {
    _id: "cat_skincare",
    name: "Skincare",
    tagline: "Clinical Serums & Barrier Repair",
    description: "Hyaluronic elixirs, green tea cleansers & overnight hydration",
    image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&h=750&fit=crop",
  },
  {
    _id: "cat_makeup",
    name: "Makeup",
    tagline: "Couture Pigments & Luminous Finish",
    description: "Soft liquid blushes, silky highlighters & airbrush powders",
    image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&h=750&fit=crop",
  },
  {
    _id: "cat_lip",
    name: "Lip Care",
    tagline: "Velvet Mattes & Plumping Gloss",
    description: "Colour revivers, satin lipsticks & nourishing overnight masks",
    image: "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=600&h=750&fit=crop",
  },
  {
    _id: "cat_fragrance",
    name: "Fragrance",
    tagline: "Haute Parfumerie & Mists",
    description: "French eau de parfums & radiant floral-amber bouquets",
    image: "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=600&h=750&fit=crop",
  },
  {
    _id: "cat_body",
    name: "Body Care",
    tagline: "Firming Botanicals & Creams",
    description: "Brazilian guaraná body creams & silk-touch elixirs",
    image: "https://images.unsplash.com/photo-1617897903246-719242758050?w=600&h=750&fit=crop",
  },
  {
    _id: "cat_sun",
    name: "Sun Care",
    tagline: "Invisible SPF 50+ Defense",
    description: "Zero white-cast cooling watermelon sun protection",
    image: "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=600&h=750&fit=crop",
  },
];

export default function ShopByCategory() {
  const [categories, setCategories] = useState(CATEGORY_SHOWCASE);
  const [selectedCategory, setSelectedCategory] = useState("Skincare");
  const [previewProducts, setPreviewProducts] = useState([]);
  const [loadingPreview, setLoadingPreview] = useState(true);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    let active = true;
    get("/categories")
      .then((res) => {
        const catList = res?.data || res?.categories;
        if (active && Array.isArray(catList) && catList.length > 0) {
          const merged = catList.map((cat, idx) => {
            const fallback = CATEGORY_SHOWCASE.find(
              (f) => f.name.toLowerCase() === String(cat.name || "").toLowerCase(),
            ) || CATEGORY_SHOWCASE[idx % CATEGORY_SHOWCASE.length];
            return {
              ...fallback,
              ...cat,
              image: cat.image || fallback.image,
              tagline: fallback.tagline,
            };
          });
          setCategories(merged);
          setSelectedCategory(merged[0].name);
        }
      })
      .catch(() => {
        // Fallback categories already loaded
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    setLoadingPreview(true);
    getProducts({ category: selectedCategory, limit: 4 })
      .then((res) => {
        if (!active) return;
        const list = res?.data || [];
        setPreviewProducts(list.slice(0, 4));
      })
      .catch(() => {
        if (active) setPreviewProducts([]);
      })
      .finally(() => {
        if (active) setLoadingPreview(false);
      });

    return () => {
      active = false;
    };
  }, [selectedCategory]);

  const activeCatObj =
    categories.find((c) => c.name === selectedCategory) || categories[0];

  return (
    <section className="bg-white dark:bg-[#181210] py-16 md:py-24 transition-colors">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12">
        {/* Section Header */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
          className="mb-10 flex flex-col items-center text-center md:mb-14"
        >
          <span className="mb-3 text-[11px] font-bold uppercase tracking-[0.22em] text-[#D9A6A0]">
            The Curated Hierarchy
          </span>
          <h2 className="font-serif text-3xl font-normal tracking-tight text-[#3B2926] dark:text-[#FAF7F2] sm:text-4xl md:text-5xl">
            Shop By Category
          </h2>
          <p className="mt-3 max-w-xl text-sm font-normal text-[#242120]/75 dark:text-[#D6CCC2] sm:text-base">
            Select a universe below to preview live formulations or open the complete curated collection.
          </p>
        </motion.div>

        {/* Interactive Category Cards Grid */}
        <div className="grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-3 xl:grid-cols-6">
          {categories.map((cat) => {
            const isSelected = cat.name === selectedCategory;
            return (
              <div
                key={cat._id || cat.slug || cat.name}
                className={`group relative flex flex-col overflow-hidden rounded-2xl transition-all duration-300 border-2 ${
                  isSelected
                    ? "border-[#3B2926] dark:border-[#D9A6A0] -translate-y-1 shadow-xl"
                    : "border-transparent bg-[#FAF7F2] dark:bg-[#1E1715] hover:-translate-y-1 hover:shadow-lg"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setSelectedCategory(cat.name)}
                  className="relative aspect-[3/4] w-full overflow-hidden bg-[#EDE3D8] dark:bg-[#221A18] text-left cursor-pointer"
                >
                  <img
                    src={cat.image}
                    alt={cat.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
                  />
                  <div
                    className={`absolute inset-0 transition-opacity ${
                      isSelected
                        ? "bg-gradient-to-t from-[#3B2926]/90 via-[#3B2926]/30 to-transparent"
                        : "bg-gradient-to-t from-[#3B2926]/80 via-[#3B2926]/20 to-transparent group-hover:opacity-95"
                    }`}
                  />

                  {isSelected && (
                    <span className="absolute top-3 left-3 rounded-full bg-[#D9A6A0] px-2.5 py-0.5 text-[9px] font-black uppercase tracking-wider text-[#120E0D] shadow-sm">
                      Selected
                    </span>
                  )}

                  {/* Overlaid Category Content */}
                  <div className="absolute inset-x-0 bottom-0 p-3.5 text-white sm:p-4">
                    <h3 className="font-serif text-base font-medium tracking-tight sm:text-lg">
                      {cat.name}
                    </h3>
                    <p className="mt-0.5 line-clamp-1 text-[10px] text-white/75">
                      {cat.tagline || cat.description}
                    </p>
                  </div>
                </button>

                <Link
                  to={`/products?category=${encodeURIComponent(cat.name)}`}
                  className="flex items-center justify-between bg-[#FAF7F2] dark:bg-[#1E1715] px-3.5 py-2.5 text-[10px] font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#D9A6A0] hover:bg-[#EDE3D8]/60 dark:hover:bg-[#2B221F] transition"
                >
                  <span>Shop {cat.name}</span>
                  <span>→</span>
                </Link>
              </div>
            );
          })}
        </div>

        {/* Live Interactive Category Preview Strip */}
        <div className="mt-10 rounded-3xl border border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2] dark:bg-[#120E0D] p-5 sm:p-8 transition-colors">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-[#EDE3D8] dark:border-[#362B27]">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#D9A6A0]">
                Live Preview · {activeCatObj?.name}
              </span>
              <h3 className="mt-1 font-serif text-2xl font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
                {activeCatObj?.tagline || activeCatObj?.name}
              </h3>
              <p className="mt-0.5 text-xs text-[#242120]/70 dark:text-[#D6CCC2]">
                {activeCatObj?.description}
              </p>
            </div>
            <Link
              to={`/products?category=${encodeURIComponent(selectedCategory)}`}
              className="self-start sm:self-auto inline-flex items-center gap-2 rounded-full bg-[#3B2926] dark:bg-[#D9A6A0] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-[#FAF7F2] dark:text-[#120E0D] hover:opacity-90 transition shadow-xs"
            >
              <span>View All {selectedCategory}</span>
              <span>→</span>
            </Link>
          </div>

          {loadingPreview ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[...Array(4)].map((_, i) => (
                <div
                  key={i}
                  className="animate-pulse rounded-2xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] p-5"
                >
                  <div className="aspect-square w-full rounded-xl bg-[#EDE3D8]/60 dark:bg-[#2B221F]" />
                  <div className="mt-4 h-3 w-1/3 rounded bg-[#EDE3D8] dark:bg-[#2B221F]" />
                  <div className="mt-2 h-4 w-4/5 rounded bg-[#EDE3D8] dark:bg-[#2B221F]" />
                </div>
              ))}
            </div>
          ) : previewProducts.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-[#1E1715] border border-[#EDE3D8] dark:border-[#362B27] p-8 text-center">
              <p className="text-xs text-[#242120]/70 dark:text-[#D6CCC2] mb-3">
                Explore our full luxury boutique to see all formulations in {selectedCategory}.
              </p>
              <Link
                to="/products"
                className="inline-flex rounded-full bg-[#3B2926] dark:bg-[#D9A6A0] px-5 py-2 text-xs font-bold uppercase tracking-wider text-[#FAF7F2] dark:text-[#120E0D]"
              >
                Browse All Products
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {previewProducts.map((product) => (
                <LuxuryProductCard
                  key={product._id || product.id}
                  product={product}
                  badgeText={selectedCategory}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
