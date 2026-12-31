import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { get } from "../../../../services/api";

const FALLBACK_CATEGORIES = [
  {
    _id: "cat_1",
    name: "Skincare",
    slug: "skincare",
    description: "Clinical hydration serums & overnight repair",
    image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&h=750&fit=crop",
    itemCount: "8 Products",
  },
  {
    _id: "cat_2",
    name: "Makeup",
    slug: "makeup",
    description: "Couture foundations, liquid blushes & setting powders",
    image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&h=750&fit=crop",
    itemCount: "12 Products",
  },
  {
    _id: "cat_3",
    name: "Lip Care",
    slug: "lip-care",
    description: "Colour revivers, velvet lipsticks & sleeping masks",
    image: "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=600&h=750&fit=crop",
    itemCount: "6 Products",
  },
  {
    _id: "cat_4",
    name: "Fragrance",
    slug: "fragrance",
    description: "Iconic French eau de parfums & floral mist bouquets",
    image: "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=600&h=750&fit=crop",
    itemCount: "5 Products",
  },
  {
    _id: "cat_5",
    name: "Body Care",
    slug: "body-care",
    description: "Brazilian tightening creams & nourishing elixirs",
    image: "https://images.unsplash.com/photo-1617897903246-719242758050?w=600&h=750&fit=crop",
    itemCount: "4 Products",
  },
  {
    _id: "cat_6",
    name: "Sun Care",
    slug: "sun-care",
    description: "Broad spectrum SPF 50+ cooling invisible defense",
    image: "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=600&h=750&fit=crop",
    itemCount: "3 Products",
  },
];

export default function ShopByCategory() {
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);

  useEffect(() => {
    let active = true;
    get("/categories")
      .then((res) => {
        const catList = res?.data || res?.categories;
        if (active && Array.isArray(catList) && catList.length > 0) {
          // Merge dynamic names with high-res editorial photography if needed
          const merged = catList.map((cat, idx) => ({
            ...cat,
            image: cat.image || FALLBACK_CATEGORIES[idx % FALLBACK_CATEGORIES.length].image,
            itemCount: `${Math.floor(Math.random() * 8) + 4} Essentials`,
          }));
          setCategories(merged);
        }
      })
      .catch(() => {
        // graceful fallback already present
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="bg-white py-16 md:py-24">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12">
        {/* Section Header */}
        <div className="mb-12 flex flex-col items-center text-center md:mb-16">
          <span className="mb-3 text-[11px] font-bold uppercase tracking-[0.22em] text-[#D9A6A0]">
            The Curated Hierarchy
          </span>
          <h2 className="font-serif text-3xl font-normal tracking-tight text-[#3B2926] sm:text-4xl md:text-5xl">
            Shop By Category
          </h2>
          <p className="mt-3 max-w-xl text-sm font-normal text-[#242120]/75 sm:text-base">
            From clinical skincare elixirs to velvet couture pigments, explore our bespoke beauty universes.
          </p>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3 xl:grid-cols-6">
          {categories.map((cat) => (
            <Link
              key={cat._id || cat.slug || cat.name}
              to={`/products?category=${encodeURIComponent(cat.name)}`}
              className="group relative flex flex-col overflow-hidden rounded-2xl bg-[#FAF7F2] transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              {/* Category Imagery */}
              <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#EDE3D8]">
                <img
                  src={cat.image}
                  alt={cat.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#3B2926]/70 via-[#3B2926]/20 to-transparent transition-opacity group-hover:opacity-90" />

                {/* Overlaid Category Content */}
                <div className="absolute inset-x-0 bottom-0 p-4 text-white sm:p-5">
                  <h3 className="font-serif text-lg font-medium tracking-tight sm:text-xl">
                    {cat.name}
                  </h3>
                  <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#D9A6A0] opacity-90 transition-all duration-200 group-hover:translate-x-1 group-hover:opacity-100">
                    Explore
                    <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

