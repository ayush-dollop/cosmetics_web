import { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import LoginForm from "./components/LoginForm.jsx";
import SignupForm from "./components/SignupForm.jsx";
import SlidingOverlay from "./components/SlidingOverlay.jsx";
import "./SlidingAuth.css";

export default function SlidingAuth({ initialMode = "login" }) {
  const location = useLocation();
  const navigate = useNavigate();

  // Determine current mode from URL or prop
  const isInitialSignup =
    initialMode === "signup" || location.pathname.endsWith("/signup");
  const [mode, setMode] = useState(isInitialSignup ? "signup" : "login");
  const [isAnimating, setIsAnimating] = useState(false);
  const animTimeoutRef = useRef(null);

  // Synchronize mode if user triggers browser Back / Forward buttons
  useEffect(() => {
    const isSignupPath = location.pathname.endsWith("/signup");
    const targetMode = isSignupPath ? "signup" : "login";
    setMode(targetMode);
  }, [location.pathname]);

  // Clean up timer on unmount
  useEffect(() => {
    return () => {
      if (animTimeoutRef.current) clearTimeout(animTimeoutRef.current);
    };
  }, []);

  const switchMode = (newMode) => {
    if (mode === newMode || isAnimating) return;

    setIsAnimating(true);
    setMode(newMode);

    // Update browser history so URL matches state without triggering full-page reload
    const targetPath = newMode === "signup" ? "/signup" : "/login";
    if (location.pathname !== targetPath) {
      navigate(targetPath, { replace: false });
    }

    // Lock switching for animation duration (820ms) to ensure smooth glitch-free transitions
    if (animTimeoutRef.current) clearTimeout(animTimeoutRef.current);
    animTimeoutRef.current = setTimeout(() => {
      setIsAnimating(false);
    }, 850);
  };

  const isSignup = mode === "signup";

  return (
    <div className="min-h-screen bg-[#FAF7F2] dark:bg-[#120E0D] text-[#242120] dark:text-[#FAF7F2] font-sans flex flex-col justify-between py-8 px-4 sm:px-6 lg:px-8 auth-3d-root relative overflow-hidden transition-colors">
      {/* Soft luxury ambient background glows */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#EDE3D8]/50 dark:bg-[#3B2926]/30 rounded-full blur-3xl pointer-events-none -translate-y-1/2" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-[#D9A6A0]/20 dark:bg-[#D9A6A0]/10 rounded-full blur-3xl pointer-events-none translate-y-1/2" />

      {/* Top Header / Back Link */}
      <header className="relative z-10 w-full max-w-5xl mx-auto flex items-center justify-between pb-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#3B2926]/80 dark:text-[#EDE3D8]/80 hover:text-[#3B2926] dark:hover:text-[#D9A6A0] transition group"
        >
          <svg
            className="w-4 h-4 transition-transform group-hover:-translate-x-1"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          <span>Return to Boutique</span>
        </Link>

        {/* Mobile/Tablet Segmented Switcher (< 1024px) */}
        <div className="flex lg:hidden items-center bg-[#EDE3D8]/60 dark:bg-[#1E1715] p-1 rounded-full border border-[#EDE3D8] dark:border-[#362B27] text-xs shadow-inner">
          <button
            type="button"
            disabled={isAnimating}
            onClick={() => switchMode("login")}
            className={`px-4 py-1.5 rounded-full font-bold uppercase tracking-wider text-[10px] transition-all duration-300 border-none cursor-pointer ${
              !isSignup
                ? "bg-[#3B2926] dark:bg-[#D9A6A0] text-[#FAF7F2] dark:text-[#120E0D] shadow-sm"
                : "bg-transparent text-[#3B2926]/70 dark:text-[#D6CCC2] hover:text-[#3B2926] dark:hover:text-[#FAF7F2]"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            disabled={isAnimating}
            onClick={() => switchMode("signup")}
            className={`px-4 py-1.5 rounded-full font-bold uppercase tracking-wider text-[10px] transition-all duration-300 border-none cursor-pointer ${
              isSignup
                ? "bg-[#3B2926] dark:bg-[#D9A6A0] text-[#FAF7F2] dark:text-[#120E0D] shadow-sm"
                : "bg-transparent text-[#3B2926]/70 dark:text-[#D6CCC2] hover:text-[#3B2926] dark:hover:text-[#FAF7F2]"
            }`}
          >
            Sign Up
          </button>
        </div>

        {/* Brand tag for top right */}
        <div className="hidden sm:block text-right">
          <span className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#D9A6A0]">
            Sanctuaire de Beauté
          </span>
        </div>
      </header>

      {/* Main 3D Card Stage */}
      <main className="relative z-10 flex-1 flex items-center justify-center my-auto">
        <div className={`auth-3d-container ${isSignup ? "mode-signup" : "mode-login"}`}>
          {/* Desktop Dual-Panel Elements */}

          {/* Sign Up Panel (Left 50%, slides to Right 50% when mode-signup) */}
          <div className="auth-form-panel sign-up-panel">
            <SignupForm
              onSwitchToLogin={() => switchMode("login")}
              isActive={isSignup}
            />
          </div>

          {/* Sign In Panel (Left 50%, active in mode-login) */}
          <div className="auth-form-panel sign-in-panel">
            <LoginForm
              onSwitchToSignup={() => switchMode("signup")}
              isActive={!isSignup}
            />
          </div>

          {/* 3D Animated Sliding Overlay Panel (Right 50%, slides Left when mode-signup) */}
          <SlidingOverlay
            onSwitchToLogin={() => switchMode("login")}
            onSwitchToSignup={() => switchMode("signup")}
            isAnimating={isAnimating}
          />
        </div>
      </main>

      {/* Footer Details */}
      <footer className="relative z-10 w-full max-w-5xl mx-auto pt-6 text-center text-[11px] text-[#242120]/60 dark:text-[#9E9188]">
        <div className="flex flex-wrap items-center justify-center gap-6">
          <Link to="/terms" className="hover:text-[#3B2926] dark:hover:text-[#D9A6A0] transition">Terms of Service</Link>
          <span>•</span>
          <Link to="/privacy" className="hover:text-[#3B2926] dark:hover:text-[#D9A6A0] transition">Privacy Ritual</Link>
          <span>•</span>
          <Link to="/contact" className="hover:text-[#3B2926] dark:hover:text-[#D9A6A0] transition">Client Care Concierge</Link>
          <span>•</span>
          <span>© {new Date().getFullYear()} Lumina Haute Beauté</span>
        </div>
      </footer>
    </div>
  );
}

