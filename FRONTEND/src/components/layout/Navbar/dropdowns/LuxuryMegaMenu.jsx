import { Link } from "react-router-dom";

export default function LuxuryMegaMenu({ onClose }) {
  const columns = [
    {
      title: "Skincare",
      link: "/products?category=Serum",
      items: [
        { name: "Clinical Hydration Serums", query: "Serum" },
        { name: "Balancing & Exfoliating Toners", query: "Toner" },
        { name: "Antioxidant Green Tea Cleansers", query: "Face Wash" },
        { name: "Overnight Probiotic Face Creams", query: "Face Cream" },
        { name: "Cooling Watermelon Sunscreen", query: "Sunscreen" },
      ],
    },
    {
      title: "Makeup",
      link: "/products?category=Blush",
      items: [
        { name: "Soft Pinch Liquid Blushes", query: "Blush" },
        { name: "Silky Touch Highlighters", query: "Highlighter" },
        { name: "Natural Finish Foundations", query: "Foundation" },
        { name: "Effortless Bronzer Sticks", query: "Bronzer" },
        { name: "Airbrush Flawless Powders", query: "Setting Powder" },
      ],
    },
    {
      title: "Lip & Fragrance",
      link: "/products?category=Lipstick",
      items: [
        { name: "Hydrating Lip Glow Balms", query: "Lip Care" },
        { name: "Retro Matte Red Lipsticks", query: "Lipstick" },
        { name: "Explosive Shine Lip Glosses", query: "Lip Gloss" },
        { name: "Haute French Eau de Parfums", query: "Perfume" },
        { name: "Firming Brazilian Body Creams", query: "Body Cream" },
      ],
    },
  ];

  return (
    <div
      role="menu"
      className="absolute left-1/2 top-full -translate-x-1/2 w-[920px] max-w-[95vw] rounded-2xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] p-8 shadow-2xl transition-all duration-300 z-50 animate-[slideDown_0.2s_ease-out]"
    >
      <div className="grid grid-cols-12 gap-8">
        {/* Category Columns */}
        <div className="col-span-8 grid grid-cols-3 gap-6">
          {columns.map((col) => (
            <div key={col.title}>
              <Link
                to={col.link}
                onClick={onClose}
                className="block font-serif text-sm font-semibold uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2] hover:text-[#D9A6A0] transition-colors"
              >
                {col.title}
              </Link>
              <div className="mt-2 h-0.5 w-8 bg-[#D9A6A0]" />
              <ul className="mt-4 space-y-2.5">
                {col.items.map((item) => (
                  <li key={item.name}>
                    <Link
                      to={`/products?category=${encodeURIComponent(item.query)}`}
                      onClick={onClose}
                      className="text-xs text-[#242120]/75 dark:text-[#D6CCC2] hover:text-[#3B2926] dark:hover:text-[#D9A6A0] hover:translate-x-0.5 transition-all inline-block"
                    >
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Featured Editorial Visual Card */}
        <div className="col-span-4 rounded-xl overflow-hidden bg-[#FAF7F2] dark:bg-[#120E0D] p-4 border border-[#EDE3D8] dark:border-[#362B27] flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#D9A6A0]">
              Curator&apos;s Choice
            </span>
            <h4 className="font-serif text-base font-semibold text-[#3B2926] dark:text-[#FAF7F2] mt-1">
              The Dewy Flush Edit
            </h4>
            <p className="text-xs text-[#242120]/70 dark:text-[#D6CCC2] mt-1 leading-relaxed">
              Rare Beauty Soft Pinch Liquid Blush blends effortlessly for an all-day bespoke glow.
            </p>
          </div>
          <div className="mt-4 aspect-[4/3] w-full rounded-lg overflow-hidden bg-[#EDE3D8] dark:bg-[#2B221F]">
            <img
              src="https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=500&h=375&fit=crop"
              alt="Curated beauty blush showcase"
              className="h-full w-full object-cover"
            />
          </div>
          <Link
            to="/products?category=Blush"
            onClick={onClose}
            className="mt-3 text-center text-xs font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2] underline hover:text-[#D9A6A0]"
          >
            Discover All Blushes
          </Link>
        </div>
      </div>
    </div>
  );
}

