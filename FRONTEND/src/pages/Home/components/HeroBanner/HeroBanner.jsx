import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  FiArrowRight,
  FiAward,
  FiChevronLeft,
  FiChevronRight,
  FiShield,
  FiStar,
  FiTruck,
} from "react-icons/fi";
import { getProducts } from "../../../../services/productService.js";
import { FALLBACK_IMAGE, resolveImage } from "../../../../utils/resolveImage.js";

const HERO_SLIDES = [
  {
    id: "couture",
    eyebrow: "The Haute Couture Beauty Edit",
    headlineStart: "Beauty That",
    headlineItalic: "Feels Like You.",
    description:
      "Handcrafted velvet pigments, clean botanical elixirs, and bespoke couture shades engineered for effortless, luminous skin.",
    ctaLabel: "Shop The Edit",
    ctaLink: "/products",
    image:
      "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=1200&h=1500&fit=crop",
    alt: "Radiant editorial model wearing Lumina Beauté clean luxury makeup",
    badge: "4.9 ★ · 12K+ Rituals",
    fallbackSpotlight: {
      tag: "Cult Icon of the Month",
      brand: "Rare Beauty",
      name: "Soft Pinch Liquid Blush & Glow",
      price: 3200,
      image:
        "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=240&h=240&fit=crop",
      link: "/products?category=Makeup",
    },
  },
  {
    id: "skincare",
    eyebrow: "Clinical Botanical Alchemy",
    headlineStart: "Cellular Glow,",
    headlineItalic: "Bottled Pure.",
    description:
      "Barrier-repairing niacinamide serums, cold-pressed rosehip actives, and weightless hydration crafted with dermatologists.",
    ctaLabel: "Explore Skincare",
    ctaLink: "/products?category=Skincare",
    image:
      "https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=1200&h=1500&fit=crop",
    alt: "Luxury botanical skincare ritual and radiant complexion",
    badge: "Derm Tested · Clean",
    fallbackSpotlight: {
      tag: "Clinical Bestseller",
      brand: "Lumina Lab",
      name: "Bio-Peptide Radiance Elixir",
      price: 2450,
      image:
        "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=240&h=240&fit=crop",
      link: "/products?category=Skincare",
    },
  },
  {
    id: "fragrance",
    eyebrow: "Haute Parfumerie Collection",
    headlineStart: "Scent That",
    headlineItalic: "Lingers Like Silk.",
    description:
      "Small-batch extrait de parfum blending Damascus rose, warm Madagascar vanilla, and smoked cedarwood for unforgettable presence.",
    ctaLabel: "Discover Scents",
    ctaLink: "/products?category=Fragrance",
    image:
      "https://images.unsplash.com/photo-1541643600914-78b084683601?w=1200&h=1500&fit=crop",
    alt: "Artisanal glass perfume bottle in warm sunlit setting",
    badge: "24-Hr Extrait Hold",
    fallbackSpotlight: {
      tag: "Signature Extrait",
      brand: "Atelier Lumina",
      name: "Velvet Oud & Rose Extrait",
      price: 4800,
      image:
        "https://images.unsplash.com/photo-1594035910387-fea47794261f?w=240&h=240&fit=crop",
      link: "/products?category=Fragrance",
    },
  },
];

const TRUST_PILLARS = [
  { icon: FiAward, title: "100%", subtitle: "Authentic Luxury" },
  { icon: FiShield, title: "Clean", subtitle: "Derm Tested" },
  { icon: FiTruck, title: "48-Hr", subtitle: "Couture Dispatch" },
];

export default function HeroBanner() {
  const shouldReduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [liveProducts, setLiveProducts] = useState([]);

  useEffect(() => {
    let active = true;
    getProducts({ limit: 3, sort: "rating" })
      .then((res) => {
        const list = res?.data || res?.products || [];
        if (active && Array.isArray(list) && list.length > 0) {
          setLiveProducts(list);
        }
      })
      .catch(() => {
        // Fallback spotlights already configured per slide
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (shouldReduceMotion || isPaused) return undefined;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [shouldReduceMotion, isPaused]);

  const currentSlide = HERO_SLIDES[activeIndex];
  const liveMatch = liveProducts[activeIndex];
  const spotlight = liveMatch
    ? {
        tag: currentSlide.fallbackSpotlight.tag,
        brand: liveMatch.brand || "Lumina Beauté",
        name: liveMatch.name || liveMatch.title,
        price: Number(liveMatch.price || 0),
        image: resolveImage(liveMatch.image),
        link: `/products/${liveMatch._id || liveMatch.id}`,
      }
    : currentSlide.fallbackSpotlight;

  const goPrev = () =>
    setActiveIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  const goNext = () =>
    setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);

  return (
    <section
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative overflow-hidden bg-[#FAF7F2] dark:bg-[#120E0D] pb-12 pt-6 sm:pb-16 sm:pt-10 lg:pb-24 lg:pt-14 transition-colors"
    >
      {/* Ambient Luxury Lighting Aura */}
      <div
        className="pointer-events-none absolute -left-24 top-6 h-80 w-80 rounded-full bg-[#EDE3D8]/80 dark:bg-[#3B2926]/40 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-24 bottom-4 h-96 w-96 rounded-full bg-[#D9A6A0]/25 dark:bg-[#D9A6A0]/12 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute left-1/2 top-1/3 h-64 w-64 -translate-x-1/2 rounded-full bg-[#D9A6A0]/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12">
        <div className="grid items-center gap-8 sm:gap-10 lg:grid-cols-12 lg:gap-12 xl:gap-16">
          {/* LEFT: Editorial Typography & Interactive Slide Controls */}
          <div className="flex flex-col items-start lg:col-span-6 xl:col-span-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentSlide.id}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, y: -12 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="w-full"
              >
                {/* Prestige Eyebrow Pill */}
                <div className="mb-4 inline-flex items-center gap-2.5 rounded-full border border-[#D9A6A0]/45 bg-white/85 dark:bg-[#1E1715]/90 px-4 py-1.5 shadow-2xs backdrop-blur-sm">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#D9A6A0] opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-[#D9A6A0]" />
                  </span>
                  <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.22em] text-[#3B2926] dark:text-[#FAF7F2]">
                    {currentSlide.eyebrow}
                  </span>
                </div>

                {/* Main Editorial Headline */}
                <h1 className="mb-4 sm:mb-6 font-serif text-4xl font-normal leading-[1.08] tracking-tight text-[#3B2926] dark:text-[#FAF7F2] sm:text-5xl md:text-6xl xl:text-[66px]">
                  {currentSlide.headlineStart}{" "}
                  <span className="block sm:inline italic font-light text-[#D9A6A0]">
                    {currentSlide.headlineItalic}
                  </span>
                </h1>

                {/* Supporting Description */}
                <p className="mb-7 max-w-xl text-sm sm:text-base lg:text-lg font-normal leading-relaxed text-[#242120]/80 dark:text-[#D6CCC2]">
                  {currentSlide.description}
                </p>

                {/* Primary & Secondary CTAs */}
                <div className="flex flex-col sm:flex-row w-full sm:w-auto items-stretch sm:items-center gap-3 sm:gap-4">
                  <Link
                    to={currentSlide.ctaLink}
                    className="group relative overflow-hidden inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-full bg-[#3B2926] dark:bg-[#D9A6A0] px-8 text-xs font-bold uppercase tracking-[0.18em] text-[#FAF7F2] dark:text-[#120E0D] shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl active:scale-[0.98]"
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full"
                    />
                    <span className="relative">{currentSlide.ctaLabel}</span>
                    <FiArrowRight className="relative text-sm transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>

                  <a
                    href="#featured-collection"
                    className="inline-flex min-h-[52px] items-center justify-center rounded-full border border-[#3B2926]/20 dark:border-[#D9A6A0]/35 bg-white/75 dark:bg-[#1E1715]/85 px-7 text-xs font-bold uppercase tracking-[0.18em] text-[#3B2926] dark:text-[#FAF7F2] backdrop-blur-sm transition-all duration-300 hover:border-[#3B2926] dark:hover:border-[#D9A6A0] hover:bg-white dark:hover:bg-[#2B221F]"
                  >
                    Explore Rituals
                  </a>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Campaign Slide Switcher + Progress Indicators */}
            <div className="mt-8 flex w-full max-w-md items-center justify-between gap-4">
              <div className="flex flex-1 items-center gap-2">
                {HERO_SLIDES.map((slide, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={`View ${slide.eyebrow}`}
                      className="group relative h-6 flex-1 flex items-center bg-transparent border-0 p-0 cursor-pointer"
                    >
                      <span className="h-[3px] w-full overflow-hidden rounded-full bg-[#3B2926]/15 dark:bg-[#FAF7F2]/15">
                        <span
                          className={`block h-full rounded-full transition-all duration-500 ${
                            isActive
                              ? "w-full bg-[#3B2926] dark:bg-[#D9A6A0]"
                              : "w-0 bg-transparent group-hover:w-1/2 group-hover:bg-[#D9A6A0]/60"
                          }`}
                        />
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous campaign slide"
                  className="grid h-9 w-9 place-items-center rounded-full border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] text-[#3B2926] dark:text-[#FAF7F2] transition hover:border-[#D9A6A0] hover:text-[#D9A6A0] active:scale-95"
                >
                  <FiChevronLeft className="text-base" />
                </button>
                <span className="min-w-[38px] text-center text-[11px] font-bold tracking-widest text-[#242120]/65 dark:text-[#D6CCC2]">
                  0{activeIndex + 1}/0{HERO_SLIDES.length}
                </span>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next campaign slide"
                  className="grid h-9 w-9 place-items-center rounded-full border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] text-[#3B2926] dark:text-[#FAF7F2] transition hover:border-[#D9A6A0] hover:text-[#D9A6A0] active:scale-95"
                >
                  <FiChevronRight className="text-base" />
                </button>
              </div>
            </div>

            {/* Trust Markers Bar */}
            <div className="mt-8 grid w-full grid-cols-3 gap-3 sm:gap-6 border-t border-[#3B2926]/10 dark:border-[#362B27] pt-6">
              {TRUST_PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div key={pillar.subtitle} className="flex items-start gap-2.5">
                    <span className="mt-0.5 hidden sm:grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-white dark:bg-[#1E1715] border border-[#EDE3D8] dark:border-[#362B27] text-[#D9A6A0]">
                      <Icon className="text-sm" />
                    </span>
                    <div>
                      <span className="block text-lg sm:text-xl font-serif font-bold text-[#3B2926] dark:text-[#FAF7F2]">
                        {pillar.title}
                      </span>
                      <span className="text-[11px] sm:text-xs font-medium text-[#242120]/70 dark:text-[#D6CCC2]">
                        {pillar.subtitle}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT: Interactive Editorial Visual Stage */}
          <div className="relative lg:col-span-6 xl:col-span-6">
            <div className="relative mx-auto w-full max-w-[540px]">
              {/* Subtle Decorative Arch Border */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-2.5 sm:-inset-3.5 rounded-[36px] border border-[#D9A6A0]/35 dark:border-[#D9A6A0]/20"
              />

              {/* Main Visual Frame */}
              <div className="relative aspect-[4/4.4] sm:aspect-[4/4.7] w-full overflow-hidden rounded-[28px] sm:rounded-[32px] bg-[#EDE3D8] dark:bg-[#221A18] shadow-2xl">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={currentSlide.image}
                    src={currentSlide.image}
                    alt={currentSlide.alt}
                    initial={shouldReduceMotion ? false : { opacity: 0.4, scale: 1.07 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0.3 }}
                    transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
                    className="h-full w-full object-cover"
                    loading="eager"
                  />
                </AnimatePresence>

                {/* Editorial Gradient Scrim */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1E1412]/70 via-[#1E1412]/10 to-transparent" />

                {/* Top Floating Social Proof Badge */}
                <motion.div
                  animate={
                    shouldReduceMotion
                      ? undefined
                      : { y: [0, -5, 0] }
                  }
                  transition={{
                    duration: 4,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="absolute right-3.5 top-3.5 sm:right-5 sm:top-5 inline-flex items-center gap-1.5 rounded-full border border-white/40 dark:border-[#362B27] bg-white/90 dark:bg-[#1E1715]/92 px-3.5 py-1.5 text-[11px] font-bold text-[#3B2926] dark:text-[#FAF7F2] shadow-lg backdrop-blur-md"
                >
                  <FiStar className="text-xs text-[#D9A6A0] fill-[#D9A6A0]" />
                  <span>{currentSlide.badge}</span>
                </motion.div>

                {/* Bottom Floating Live Product Spotlight Card */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={spotlight.name}
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0, y: 8 }}
                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute bottom-3.5 left-3.5 right-3.5 sm:bottom-5 sm:left-5 sm:right-5 rounded-2xl border border-white/45 dark:border-[#362B27] bg-white/92 dark:bg-[#1E1715]/94 p-3.5 sm:p-4 shadow-xl backdrop-blur-md"
                  >
                    <div className="flex items-center gap-3 sm:gap-3.5">
                      <img
                        src={spotlight.image}
                        alt={spotlight.name}
                        onError={(e) => {
                          e.target.src = FALLBACK_IMAGE;
                        }}
                        className="h-12 w-12 sm:h-14 sm:w-14 rounded-xl object-cover bg-[#FAF7F2] dark:bg-[#120E0D] shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <span className="inline-block text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#D9A6A0]">
                          {spotlight.tag}
                        </span>
                        <h2 className="truncate text-xs sm:text-sm font-bold text-[#3B2926] dark:text-[#FAF7F2] m-0">
                          {spotlight.name}
                        </h2>
                        <div className="mt-0.5 flex items-center justify-between gap-2">
                          <span className="text-[11px] sm:text-xs font-semibold text-[#242120]/80 dark:text-[#D6CCC2] truncate">
                            {spotlight.brand} · ₹{Number(spotlight.price || 0).toLocaleString("en-IN")}
                          </span>
                          <Link
                            to={spotlight.link}
                            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#3B2926] dark:bg-[#D9A6A0] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#FAF7F2] dark:text-[#120E0D] transition hover:opacity-90"
                          >
                            <span>View</span>
                            <FiArrowRight className="text-[11px]" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
