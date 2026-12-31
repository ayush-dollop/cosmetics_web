import { motion } from "framer-motion";
import { Link } from "react-router-dom";

export default function HeroBanner() {
  return (
    <section className="relative overflow-hidden bg-[#FAF7F2] pb-16 pt-8 md:pb-24 md:pt-14">
      {/* Background Subtle Gradient Blobs */}
      <div
        className="pointer-events-none absolute -left-20 top-10 h-72 w-72 rounded-full bg-[#EDE3D8]/60 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-20 bottom-10 h-80 w-80 rounded-full bg-[#D9A6A0]/20 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
          {/* Editorial Content Column */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-start lg:col-span-7 xl:col-span-6"
          >
            {/* Prestige Eyebrow Badge */}
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#D9A6A0]/40 bg-white/80 px-4 py-1.5 backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-[#D9A6A0]" />
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#3B2926]">
                The Haute Couture Beauty Edit
              </span>
            </div>

            {/* Main Editorial Headline */}
            <h1 className="mb-6 font-serif text-4xl font-normal leading-[1.12] tracking-tight text-[#3B2926] sm:text-5xl md:text-6xl lg:text-[68px]">
              Beauty That Feels Like <span className="italic font-light text-[#D9A6A0]">You.</span>
            </h1>

            {/* Supporting Description */}
            <p className="mb-8 max-w-xl text-base font-normal leading-relaxed text-[#242120]/80 sm:text-lg">
              Discover thoughtfully curated beauty essentials designed to celebrate your natural glow. Handcrafted pigments, clean botanical elixirs, and bespoke couture shades for timeless radiance.
            </p>

            {/* Action CTAs */}
            <div className="flex w-full flex-wrap items-center gap-4 sm:w-auto">
              <Link
                to="/products"
                className="inline-flex min-h-[52px] items-center justify-center rounded-full bg-[#3B2926] px-8 text-xs font-bold uppercase tracking-[0.18em] text-[#FAF7F2] shadow-sm transition-all duration-300 hover:bg-[#242120] hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0"
              >
                Shop Now
              </Link>
              <a
                href="#featured-collection"
                className="inline-flex min-h-[52px] items-center justify-center rounded-full border border-[#3B2926]/20 bg-white/70 px-8 text-xs font-bold uppercase tracking-[0.18em] text-[#3B2926] backdrop-blur-sm transition-all duration-300 hover:border-[#3B2926] hover:bg-white"
              >
                Explore Collection
              </a>
            </div>

            {/* Trust Markers Bar */}
            <div className="mt-12 grid w-full grid-cols-3 gap-4 border-t border-[#3B2926]/10 pt-8 sm:gap-6">
              <div>
                <span className="block text-xl font-bold text-[#3B2926] sm:text-2xl">100%</span>
                <span className="text-xs font-medium text-[#242120]/70">Authentic Luxury</span>
              </div>
              <div>
                <span className="block text-xl font-bold text-[#3B2926] sm:text-2xl">Clean</span>
                <span className="text-xs font-medium text-[#242120]/70">Derm Tested</span>
              </div>
              <div>
                <span className="block text-xl font-bold text-[#3B2926] sm:text-2xl">Cruelty</span>
                <span className="text-xs font-medium text-[#242120]/70">Free Formulations</span>
              </div>
            </div>
          </motion.div>

          {/* Visual Editorial Image Column */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="relative lg:col-span-5 xl:col-span-6"
          >
            <div className="relative mx-auto aspect-[4/5] w-full max-w-[520px] overflow-hidden rounded-[32px] bg-[#EDE3D8] shadow-2xl">
              <img
                src="https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=1200&h=1500&fit=crop"
                alt="Radiant model with luxury clean makeup"
                className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                loading="eager"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#3B2926]/40 via-transparent to-transparent pointer-events-none" />

              {/* Floating Feature Card */}
              <div className="absolute bottom-6 left-6 right-6 rounded-2xl border border-white/40 bg-white/85 p-4 shadow-xl backdrop-blur-md transition-all hover:bg-white sm:p-5">
                <div className="flex items-center gap-3.5">
                  <img
                    src="https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=120&h=120&fit=crop"
                    alt="Dior Addict Lip Glow"
                    className="h-14 w-14 rounded-xl object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-[#D9A6A0]">
                      Cult Icon of the Month
                    </span>
                    <h3 className="truncate text-sm font-bold text-[#3B2926]">
                      Soft Pinch Liquid Blush & Glow
                    </h3>
                    <div className="flex items-center justify-between mt-0.5">
                      <span className="text-xs font-semibold text-[#242120]">Rare Beauty · ₹3,200</span>
                      <Link
                        to="/products"
                        className="text-[11px] font-bold uppercase tracking-wider text-[#3B2926] underline hover:text-[#D9A6A0]"
                      >
                        View
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

