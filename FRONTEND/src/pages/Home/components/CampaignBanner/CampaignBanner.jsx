import { Link } from "react-router-dom";

export default function CampaignBanner() {
  return (
    <section className="relative overflow-hidden bg-[#3B2926] text-[#FAF7F2] py-20 lg:py-28">
      {/* Decorative Editorial Border Overlay */}
      <div
        className="pointer-events-none absolute inset-4 border border-[#D9A6A0]/20 rounded-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-16">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Campaign Narrative */}
          <div className="flex flex-col items-start lg:col-span-7">
            <span className="mb-4 inline-block text-[11px] font-bold uppercase tracking-[0.24em] text-[#D9A6A0]">
              Seasonal Limited Edition
            </span>

            <h2 className="mb-6 font-serif text-4xl font-normal leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Your Glow, <br className="hidden sm:inline" />
              <span className="italic text-[#D9A6A0]">Your Rules.</span>
            </h2>

            <p className="mb-8 max-w-xl text-base font-normal leading-relaxed text-[#FAF7F2]/80 sm:text-lg">
              Embrace effortless skin-first makeup and intoxicating French florals. For a limited time, receive a complimentary signature travel vanity and miniature elixir on orders above ₹2,499.
            </p>

            {/* Exclusive Promo Code Callout */}
            <div className="mb-8 flex flex-wrap items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
              <span className="text-xs uppercase tracking-wider text-[#FAF7F2]/70 font-medium">
                Exclusive Privilege Code:
              </span>
              <span className="rounded-lg bg-[#D9A6A0] px-3.5 py-1 text-xs font-black uppercase tracking-widest text-[#3B2926]">
                GLOWRULES
              </span>
            </div>

            <Link
              to="/products"
              className="inline-flex min-h-[52px] items-center justify-center rounded-full bg-[#FAF7F2] px-8 text-xs font-bold uppercase tracking-[0.18em] text-[#3B2926] shadow-lg transition-all duration-300 hover:bg-white hover:scale-105 active:scale-100"
            >
              Shop The Campaign
            </Link>
          </div>

          {/* Visual Showcase Card */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto aspect-[4/5] w-full max-w-[440px] overflow-hidden rounded-[28px] border border-white/15 bg-[#242120] shadow-2xl">
              <img
                src="https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=1000&h=1300&fit=crop"
                alt="Luxury fragrance and couture cosmetic collection"
                className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />

              <div className="absolute bottom-6 left-6 right-6">
                <span className="block text-xs uppercase tracking-widest text-[#D9A6A0] font-bold">
                  Haute Parfumerie
                </span>
                <p className="mt-1 font-serif text-xl text-white font-medium">
                  Yves Saint Laurent Libre EDP Intense
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

