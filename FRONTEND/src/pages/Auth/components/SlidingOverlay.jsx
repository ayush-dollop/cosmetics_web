import { Link } from "react-router-dom";

export default function SlidingOverlay({
  onSwitchToLogin,
  onSwitchToSignup,
  isSignup = false,
  isAnimating = false,
}) {
  return (
    <div className="auth-overlay-container hidden lg:block" aria-hidden="true">
      <div className="auth-overlay">
        {/* Subtle 3D dynamic sheen highlight */}
        <div className="overlay-sheen" />

        {/* ------------------------------------------------------------- */}
        {/* LEFT OVERLAY PANEL (Shown when overlay moves left in signup mode) */}
        {/* ------------------------------------------------------------- */}
        <div className="overlay-panel overlay-left-panel">
          {/* Background image */}
          <img
            src="https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=1200&h=1500&fit=crop"
            alt="Lumina haute cosmetics editorial"
            className="absolute inset-0 h-full w-full object-cover opacity-60 pointer-events-none"
            loading="eager"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#242120] via-[#3B2926]/80 to-[#3B2926]/90" />

          {/* Content */}
          <div className="relative z-10 flex flex-col items-center max-w-sm px-6">
            {/* Brand emblem */}
            <Link to="/" className="inline-block mb-6 group">
              <span className="font-serif text-2xl font-bold tracking-[0.24em] text-[#FAF7F2] transition-colors group-hover:text-[#D9A6A0]">
                LUMINA
              </span>
              <span className="block text-[8px] font-bold uppercase tracking-[0.38em] text-[#D9A6A0]">
                Beauté Atelier
              </span>
            </Link>

            <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#FAF7F2]">
              Welcome Back, Radiant
            </h2>
            <div className="h-0.5 w-10 bg-[#D9A6A0] my-4 rounded-full" />
            <p className="text-xs text-[#FAF7F2]/80 leading-relaxed mb-8 font-light">
              Already part of our inner circle? Sign in to access your saved orders, personalized skin rituals, and exclusive member gifts.
            </p>

            <button
              type="button"
              disabled={isAnimating}
              onClick={onSwitchToLogin}
              className="overlay-ghost-btn group"
            >
              <span>Sign In</span>
              <svg
                className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </button>

            {/* Perks teaser */}
            <div className="mt-10 flex items-center gap-3 text-[10px] text-[#FAF7F2]/60 uppercase tracking-widest">
              <span>✦ Bespoke Vanity</span>
              <span>✦ VIP Pre-orders</span>
            </div>
          </div>
        </div>

        {/* ------------------------------------------------------------- */}
        {/* RIGHT OVERLAY PANEL (Shown when overlay is on right in login mode) */}
        {/* ------------------------------------------------------------- */}
        <div className="overlay-panel overlay-right-panel">
          {/* Background image */}
          <img
            src="https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=1200&h=1500&fit=crop"
            alt="Lumina luxury beauty editorial campaign"
            className="absolute inset-0 h-full w-full object-cover opacity-60 pointer-events-none"
            loading="eager"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#242120] via-[#3B2926]/80 to-[#3B2926]/90" />

          {/* Content */}
          <div className="relative z-10 flex flex-col items-center max-w-sm px-6">
            {/* Brand emblem */}
            <Link to="/" className="inline-block mb-6 group">
              <span className="font-serif text-2xl font-bold tracking-[0.24em] text-[#FAF7F2] transition-colors group-hover:text-[#D9A6A0]">
                LUMINA
              </span>
              <span className="block text-[8px] font-bold uppercase tracking-[0.38em] text-[#D9A6A0]">
                Beauté Atelier
              </span>
            </Link>

            <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#FAF7F2]">
              New to Lumina?
            </h2>
            <div className="h-0.5 w-10 bg-[#D9A6A0] my-4 rounded-full" />
            <p className="text-xs text-[#FAF7F2]/80 leading-relaxed mb-8 font-light">
              Join our beauty sanctuary and indulge in bespoke recommendations, early access to limited artisanal batches, and complimentary luxury samples.
            </p>

            <button
              type="button"
              disabled={isAnimating}
              onClick={onSwitchToSignup}
              className="overlay-ghost-btn group"
            >
              <span>Create Account</span>
              <svg
                className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </button>

            {/* Perks teaser */}
            <div className="mt-10 flex items-center gap-3 text-[10px] text-[#FAF7F2]/60 uppercase tracking-widest">
              <span>✦ Free Luxury Samples</span>
              <span>✦ 10% Off First Ritual</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

