import { Link } from "react-router-dom";

export default function BrandStorySection() {
  const pillars = [
    {
      title: "Clean Formulations",
      desc: "Formulated without parabens, phthalates, or harsh sulfates. Kind to delicate skin barriers.",
    },
    {
      title: "Dermatologically Proven",
      desc: "Rigorously tested by clinical cosmetic chemists to deliver visible, transformative results.",
    },
    {
      title: "Certified Cruelty-Free",
      desc: "Proudly Leaping Bunny certified. We never test on animals at any stage of creation.",
    },
    {
      title: "Conscious Luxury",
      desc: "Recyclable fluted glass, FSC-certified signature paper boxes, and responsible sourcing.",
    },
  ];

  return (
    <section id="brand-story" className="bg-[#FAF7F2] dark:bg-[#120E0D] py-20 lg:py-28 border-t border-[#EDE3D8] dark:border-[#362B27] transition-colors">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Editorial Visual Stack */}
          <div className="relative lg:col-span-6">
            <div className="relative mx-auto aspect-[4/5] w-full max-w-[480px] overflow-hidden rounded-[32px] bg-[#EDE3D8] dark:bg-[#221A18] shadow-xl">
              <img
                src="https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=1000&h=1250&fit=crop"
                alt="Lumina luxury cosmetics brand ethos"
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </div>
            {/* Overlapping Detail Card */}
            <div className="absolute -bottom-6 -right-2 hidden sm:block max-w-[240px] rounded-2xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] p-5 shadow-xl">
              <span className="block text-3xl font-serif font-light text-[#D9A6A0]">100%</span>
              <p className="mt-1 text-xs font-medium text-[#3B2926] dark:text-[#FAF7F2]">
                Thoughtfully crafted to elevate your daily self-care ritual.
              </p>
            </div>
          </div>

          {/* Editorial Narrative Column */}
          <div className="flex flex-col items-start lg:col-span-6">
            <span className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#D9A6A0]">
              Our Heritage & Ethos
            </span>

            <h2 className="mt-3 font-serif text-3xl font-normal tracking-tight text-[#3B2926] dark:text-[#FAF7F2] sm:text-4xl lg:text-5xl">
              Beauty Is <span className="italic text-[#D9A6A0]">Personal.</span>
            </h2>

            <p className="mt-6 text-base font-normal leading-relaxed text-[#242120]/80 dark:text-[#D6CCC2] sm:text-lg">
              Born from the belief that authentic beauty begins with self-celebration, Lumina unites Parisian couture elegance with high-potency clinical skincare. We craft bespoke shade ranges that honour diverse complexions, ensuring every formulation enhances—rather than masks—your authentic radiance.
            </p>

            {/* Brand Pillars Grid */}
            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2">
              {pillars.map((pillar) => (
                <div key={pillar.title} className="flex flex-col">
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#D9A6A0]" />
                    <h3 className="font-serif text-base font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
                      {pillar.title}
                    </h3>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#242120]/70 dark:text-[#D6CCC2]">
                    {pillar.desc}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-10">
              <Link
                to="/products"
                className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#3B2926] dark:bg-[#D9A6A0] px-8 text-xs font-bold uppercase tracking-[0.18em] text-[#FAF7F2] dark:text-[#120E0D] shadow-sm transition hover:bg-[#242120] dark:hover:bg-[#EDE3D8] hover:shadow-md"
              >
                Learn More & Shop
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

