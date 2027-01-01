import { Link } from "react-router-dom";

export default function AuthLayout({
  children,
  title,
  subtitle,
  campaignImage = "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=1200&h=1500&fit=crop",
  quote = "Beauty that feels like you. Curated luxury essentials crafted to celebrate your natural glow.",
  author = "Lumina Beauté Atelier",
}) {
  return (
    <div className="min-h-screen bg-[#FAF7F2] dark:bg-[#120E0D] text-[#242120] dark:text-[#FAF7F2] font-sans flex flex-col justify-between transition-colors">
      <div className="flex-1 grid lg:grid-cols-12 min-h-screen">
        {/* Left Column: Editorial Campaign Visual (Desktop >= 1024px) */}
        <div className="relative hidden lg:flex lg:col-span-5 xl:col-span-6 overflow-hidden bg-[#3B2926]">
          <img
            src={campaignImage}
            alt="Lumina luxury beauty editorial campaign"
            className="absolute inset-0 h-full w-full object-cover opacity-85 transition-transform duration-1000 hover:scale-105"
            loading="eager"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#3B2926] via-[#3B2926]/40 to-transparent" />

          {/* Top Brand Tag */}
          <div className="absolute top-10 left-10 z-10">
            <Link to="/" className="inline-block group">
              <span className="font-serif text-2xl font-bold tracking-[0.24em] text-[#FAF7F2] transition-colors group-hover:text-[#D9A6A0]">
                LUMINA
              </span>
              <span className="block text-[9px] font-bold uppercase tracking-[0.34em] text-[#D9A6A0]">
                Beauté
              </span>
            </Link>
          </div>

          {/* Bottom Editorial Quote Card */}
          <div className="relative z-10 mt-auto p-12 text-[#FAF7F2]">
            <div className="rounded-2xl border border-white/20 bg-[#3B2926]/60 p-6 backdrop-blur-md max-w-lg">
              <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#D9A6A0]">
                The Haute Experience
              </span>
              <p className="mt-2 font-serif text-lg font-light leading-relaxed italic text-white/95">
                &ldquo;{quote}&rdquo;
              </p>
              <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-xs">
                <span className="text-[#D9A6A0] font-medium tracking-wider">{author}</span>
                <span className="text-white/60 text-[11px]">100% Authentic Luxury</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Authentication Form */}
        <div className="flex flex-col justify-center items-center lg:col-span-7 xl:col-span-6 px-4 py-12 sm:px-8 md:px-12 lg:px-16 xl:px-20">
          <div className="w-full max-w-md">
            {/* Mobile / Tablet Brand Header */}
            <div className="mb-8 text-center lg:text-left">
              <Link to="/" className="inline-block group mb-3">
                <span className="font-serif text-2xl font-bold tracking-[0.24em] text-[#3B2926] dark:text-[#FAF7F2] transition-colors group-hover:text-[#D9A6A0]">
                  LUMINA
                </span>
                <span className="block text-[9px] font-bold uppercase tracking-[0.34em] text-[#D9A6A0]">
                  Haute Parfumerie & Beauté
                </span>
              </Link>
              <h1 className="font-serif text-3xl sm:text-4xl font-normal tracking-tight text-[#3B2926] dark:text-[#FAF7F2]">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-2 text-sm text-[#242120]/75 dark:text-[#D6CCC2]">
                  {subtitle}
                </p>
              )}
            </div>

            {/* Form Body */}
            <div className="rounded-2xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] p-6 sm:p-8 shadow-sm">
              {children}
            </div>

            {/* Secure Footer Note */}
            <div className="mt-8 text-center text-xs text-[#242120]/60 dark:text-[#9E9188]">
              <p className="flex items-center justify-center gap-1.5">
                <svg className="h-3.5 w-3.5 text-emerald-600" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span>Encrypted 256-bit secure client session</span>
              </p>
              <div className="mt-2 flex justify-center gap-4 text-[11px]">
                <Link to="/" className="hover:text-[#3B2926] dark:hover:text-[#D9A6A0] underline">
                  Back to Home
                </Link>
                <span>·</span>
                <Link to="/products" className="hover:text-[#3B2926] dark:hover:text-[#D9A6A0] underline">
                  Explore Products
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

