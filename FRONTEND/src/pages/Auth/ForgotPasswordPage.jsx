import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { post } from "../../services/api";
import { useToast } from "../../components/common/Toast/useToast.js";
import AuthLayout from "./components/AuthLayout.jsx";

export default function ForgotPasswordPage() {
  const [identifier, setIdentifier] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [dispatched, setDispatched] = useState(false);
  const [devOtpHint, setDevOtpHint] = useState("");
  const navigate = useNavigate();
  const toast = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setDevOtpHint("");

    const trimmed = identifier.trim();
    if (!trimmed) {
      setError("Please enter your registered email or phone number.");
      return;
    }

    setLoading(true);
    try {
      const res = await post("/auth/password/otp", { identifier: trimmed });
      setDispatched(true);
      if (res?.devOtp) {
        setDevOtpHint(res.devOtp);
      }
      toast.success(res?.message || "Verification code dispatched if account exists.");
    } catch (err) {
      setError(err.message || "Unable to request password recovery. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Recover Your Access"
      subtitle="Enter your registered account details. We will send you a secure verification code."
      campaignImage="https://images.unsplash.com/photo-1541643600914-78b084683601?w=1200&h=1500&fit=crop"
      quote="Simplicity is the keynote of all true elegance. We will have you back to your beauty vanity in a few moments."
      author="Lumina Client Concierge"
    >
      {error && (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-rose-200 dark:border-rose-900/50 bg-rose-50 dark:bg-rose-950/40 p-4 text-xs font-medium text-rose-800 dark:text-rose-200"
        >
          {error}
        </div>
      )}

      {dispatched ? (
        <div className="space-y-5 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#EDE3D8] dark:bg-[#2B221F] text-2xl">
            📬
          </div>
          <h2 className="font-serif text-xl font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
            Verification Code Sent
          </h2>
          <p className="text-xs leading-relaxed text-[#242120]/75 dark:text-[#D6CCC2]">
            If an account is associated with <strong className="text-[#3B2926] dark:text-[#D9A6A0]">{identifier}</strong>, we have dispatched a 6-digit one-time code.
          </p>

          {devOtpHint && (
            <div className="rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-3 text-xs text-amber-900 dark:text-amber-200">
              Dev SMTP fallback OTP: <strong className="font-mono tracking-widest">{devOtpHint}</strong>
            </div>
          )}

          <div className="pt-2">
            <button
              onClick={() =>
                navigate(
                  `/reset-password?identifier=${encodeURIComponent(identifier.trim())}${devOtpHint ? `&otp=${encodeURIComponent(devOtpHint)}` : ""}`,
                )
              }
              className="h-12 w-full rounded-full bg-[#3B2926] dark:bg-[#D9A6A0] text-xs font-bold uppercase tracking-[0.18em] text-[#FAF7F2] dark:text-[#120E0D] shadow-sm transition hover:opacity-90"
            >
              Enter Code & Reset Password
            </button>
          </div>

          <div className="pt-4 border-t border-[#EDE3D8] dark:border-[#362B27]">
            <button
              type="button"
              onClick={() => setDispatched(false)}
              className="text-xs text-[#242120]/60 dark:text-[#D6CCC2] hover:text-[#3B2926] dark:hover:text-[#D9A6A0] underline"
            >
              Did not receive code? Try another email
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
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
                onChange={(e) => {
                  setIdentifier(e.target.value);
                  setError("");
                }}
                placeholder="e.g. name@domain.com or phone..."
                disabled={loading}
                className="h-12 w-full rounded-xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#120E0D] px-4 text-sm text-[#242120] dark:text-[#FAF7F2] placeholder-[#242120]/40 dark:placeholder-[#9E9188] outline-none transition focus:border-[#3B2926] dark:focus:border-[#D9A6A0] focus:ring-2 focus:ring-[#3B2926]/10 disabled:opacity-50"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="h-12 w-full rounded-full bg-[#3B2926] dark:bg-[#D9A6A0] text-xs font-bold uppercase tracking-[0.18em] text-[#FAF7F2] dark:text-[#120E0D] shadow-sm transition hover:opacity-95 hover:shadow-md active:scale-98 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <svg className="h-4 w-4 animate-spin text-current" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                <span>Requesting Code...</span>
              </>
            ) : (
              <span>Send Verification Code</span>
            )}
          </button>
        </form>
      )}

      {/* Back to Login */}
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

