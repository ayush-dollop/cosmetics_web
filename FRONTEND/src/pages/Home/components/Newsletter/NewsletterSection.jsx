import { useState } from "react";
import { post } from "../../../../services/api";
import { useToast } from "../../../../components/common/Toast/useToast.js";

export default function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const toast = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    const trimmed = email.trim();
    if (!trimmed) {
      setErrorMessage("Please enter your email address.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmed)) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }

    try {
      setSubmitting(true);
      const res = await post("/newsletter/subscribe", { email: trimmed });
      setIsSubscribed(true);
      toast.success(res.message || "Thank you for joining the Lumina Beauty circle!");
    } catch (err) {
      const msg = err.message || "Unable to complete subscription. Please try again.";
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="relative overflow-hidden bg-[#EDE3D8] dark:bg-[#1E1715] py-20 lg:py-24 transition-colors">
      {/* Decorative Warm Ivory Blobs */}
      <div
        className="pointer-events-none absolute -left-12 top-0 h-64 w-64 rounded-full bg-[#FAF7F2]/50 dark:bg-[#3B2926]/25 blur-2xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-12 bottom-0 h-64 w-64 rounded-full bg-[#D9A6A0]/20 dark:bg-[#D9A6A0]/10 blur-2xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6">
        <span className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#3B2926]/70 dark:text-[#D9A6A0]">
          Exclusive Haute Privileges
        </span>

        <h2 className="mt-3 font-serif text-3xl font-normal tracking-tight text-[#3B2926] dark:text-[#FAF7F2] sm:text-4xl lg:text-5xl">
          Join The Lumina Circle
        </h2>

        <p className="mt-4 text-sm font-normal text-[#242120]/75 dark:text-[#D6CCC2] sm:text-base">
          Subscribe to receive private invitations to runway launches, bespoke masterclasses, and an exclusive 10% welcome privilege on your first order.
        </p>

        {isSubscribed ? (
          <div className="mt-8 rounded-2xl border border-emerald-300 dark:border-emerald-800 bg-white/85 dark:bg-[#120E0D]/80 p-6 shadow-sm backdrop-blur-sm">
            <span className="text-2xl">✨</span>
            <h3 className="mt-2 font-serif text-lg font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
              Welcome to The Circle
            </h3>
            <p className="mt-1 text-xs text-[#242120]/70 dark:text-[#D6CCC2]">
              Your 10% welcome code has been sent. Use code <strong className="text-[#3B2926] dark:text-[#D9A6A0]">FIRST10</strong> at checkout.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-8">
            <div className="mx-auto flex max-w-md flex-col gap-3 sm:flex-row sm:items-center">
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setErrorMessage("");
                }}
                placeholder="Enter your email address..."
                aria-label="Email address"
                disabled={submitting}
                className="h-12 flex-1 rounded-full border border-[#3B2926]/20 dark:border-[#362B27] bg-white dark:bg-[#120E0D] px-5 text-sm text-[#242120] dark:text-[#FAF7F2] placeholder-[#242120]/40 dark:placeholder-[#9E9188] outline-none transition focus:border-[#3B2926] dark:focus:border-[#D9A6A0] focus:ring-2 focus:ring-[#3B2926]/10 disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={submitting}
                className="h-12 rounded-full bg-[#3B2926] dark:bg-[#D9A6A0] px-8 text-xs font-bold uppercase tracking-[0.18em] text-[#FAF7F2] dark:text-[#120E0D] shadow-sm transition hover:bg-[#242120] dark:hover:bg-[#EDE3D8] hover:shadow-md active:scale-95 disabled:opacity-50"
              >
                {submitting ? "Joining..." : "Subscribe"}
              </button>
            </div>

            {errorMessage && (
              <p className="mt-3 text-xs font-medium text-rose-700 dark:text-rose-400">{errorMessage}</p>
            )}

            <p className="mt-4 text-[11px] text-[#242120]/60 dark:text-[#9E9188]">
              We respect your privacy. You may unsubscribe anytime with one click.
            </p>
          </form>
        )}
      </div>
    </section>
  );
}

