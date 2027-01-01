import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { post } from "../../services/api";
import { useToast } from "../../components/common/Toast/useToast.js";
import AuthLayout from "./components/AuthLayout.jsx";

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [identifier, setIdentifier] = useState(
    searchParams.get("identifier") || ""
  );
  const [otp, setOtp] = useState(searchParams.get("otp") || "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!identifier.trim()) {
      setError("Please provide your account email or phone.");
      return;
    }

    if (!otp.trim()) {
      setError("Please enter the verification code sent to your email or phone.");
      return;
    }

    if (!password) {
      setError("Please provide a new password.");
      return;
    }

    if (
      password.length < 8 ||
      !/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)
    ) {
      setError("Password must be at least 8 characters with uppercase, lowercase and a number.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await post("/auth/password/reset", {
        identifier: identifier.trim(),
        otp: otp.trim(),
        password,
      });

      toast.success(res?.message || "Password successfully reset! Please sign in.");
      navigate("/login", { replace: true });
    } catch (err) {
      setError(err.message || "Unable to reset password. The code may have expired.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create New Password"
      subtitle="Enter the verification code and set a strong, memorable new password."
      campaignImage="https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=1200&h=1500&fit=crop"
      quote="Confidence is silent. Luxury is discreet. Your account security remains our highest priority."
      author="Lumina Security & Privacy"
    >
      {error && (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-rose-200 dark:border-rose-900/50 bg-rose-50 dark:bg-rose-950/40 p-4 text-xs font-medium text-rose-800 dark:text-rose-200"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Identifier */}
        <div>
          <label
            htmlFor="identifier"
            className="block text-xs font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2]"
          >
            Email Address or Phone
          </label>
          <div className="mt-1.5">
            <input
              id="identifier"
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="e.g. name@domain.com"
              disabled={loading}
              className="h-11 w-full rounded-xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#120E0D] px-4 text-sm text-[#242120] dark:text-[#FAF7F2] placeholder-[#242120]/40 dark:placeholder-[#9E9188] outline-none transition focus:border-[#3B2926] dark:focus:border-[#D9A6A0] focus:ring-2 focus:ring-[#3B2926]/10 disabled:opacity-50"
            />
          </div>
        </div>

        {/* OTP Code */}
        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="otp"
              className="block text-xs font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2]"
            >
              Verification Code (OTP)
            </label>
            <Link
              to="/forgot-password"
              className="text-xs text-[#D9A6A0] hover:opacity-80 transition font-medium"
            >
              Resend Code
            </Link>
          </div>
          <div className="mt-1.5">
            <input
              id="otp"
              type="text"
              maxLength={8}
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="6-Digit Verification Code"
              disabled={loading}
              className="h-11 w-full rounded-xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#120E0D] px-4 text-sm font-mono tracking-widest text-[#242120] dark:text-[#FAF7F2] placeholder-[#242120]/40 dark:placeholder-[#9E9188] outline-none transition focus:border-[#3B2926] dark:focus:border-[#D9A6A0] focus:ring-2 focus:ring-[#3B2926]/10 disabled:opacity-50"
            />
          </div>
        </div>

        {/* New Password */}
        <div>
          <label
            htmlFor="password"
            className="block text-xs font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2]"
          >
            New Password
          </label>
          <div className="mt-1.5 relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min 8 characters (upper, lower & number)"
              disabled={loading}
              className="h-11 w-full rounded-xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#120E0D] px-4 pr-11 text-sm text-[#242120] dark:text-[#FAF7F2] placeholder-[#242120]/40 dark:placeholder-[#9E9188] outline-none transition focus:border-[#3B2926] dark:focus:border-[#D9A6A0] focus:ring-2 focus:ring-[#3B2926]/10 disabled:opacity-50"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#242120]/45 dark:text-[#9E9188] hover:text-[#242120] dark:hover:text-[#FAF7F2] transition"
            >
              {showPassword ? (
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                </svg>
              ) : (
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Confirm Password */}
        <div>
          <label
            htmlFor="confirmPassword"
            className="block text-xs font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2]"
          >
            Confirm Password
          </label>
          <div className="mt-1.5 relative">
            <input
              id="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repeat new password"
              disabled={loading}
              className="h-11 w-full rounded-xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#120E0D] px-4 pr-11 text-sm text-[#242120] dark:text-[#FAF7F2] placeholder-[#242120]/40 dark:placeholder-[#9E9188] outline-none transition focus:border-[#3B2926] dark:focus:border-[#D9A6A0] focus:ring-2 focus:ring-[#3B2926]/10 disabled:opacity-50"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              aria-label={showConfirmPassword ? "Hide password" : "Show password"}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#242120]/45 dark:text-[#9E9188] hover:text-[#242120] dark:hover:text-[#FAF7F2] transition"
            >
              {showConfirmPassword ? (
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                </svg>
              ) : (
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              )}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-2 h-12 w-full rounded-full bg-[#3B2926] dark:bg-[#D9A6A0] text-xs font-bold uppercase tracking-[0.18em] text-[#FAF7F2] dark:text-[#120E0D] shadow-sm transition hover:opacity-95 hover:shadow-md active:scale-98 disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <svg className="h-4 w-4 animate-spin text-current" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              <span>Updating Password...</span>
            </>
          ) : (
            <span>Confirm & Sign In</span>
          )}
        </button>
      </form>

      <div className="mt-6 border-t border-[#EDE3D8] dark:border-[#362B27] pt-6 text-center text-xs text-[#242120]/75 dark:text-[#D6CCC2]">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 font-bold text-[#3B2926] dark:text-[#D9A6A0] hover:opacity-80 transition"
        >
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          <span>Return to Sign In</span>
        </Link>
      </div>
    </AuthLayout>
  );
}

