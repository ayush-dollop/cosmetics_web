import { FiArrowRight, FiCheck, FiLock } from "react-icons/fi";
import "./AnimatedOrderButton.css";

/**
 * Animated Checkout CTA button:
 * - "idle": sleek pill with price & hover arrow
 * - "processing": parcel loads into delivery truck, doors close, headlights turn on & truck drives across road
 * - "confirmed": emerald success state with check icon
 */
export default function AnimatedOrderButton({
  phase = "idle",
  total = 0,
  disabled = false,
  onClick,
}) {
  const isAnimating = phase === "processing";
  const isDone = phase === "confirmed";

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || isAnimating || isDone}
      className={`group lumina-order-btn mt-3 px-6 text-xs sm:text-sm font-bold uppercase tracking-[0.14em] ${
        isDone ? "is-done" : isAnimating ? "is-animating" : "is-idle"
      }`}
    >
      {/* Idle hover sheen */}
      {phase === "idle" && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 group-hover:translate-x-full"
        />
      )}

      {/* Idle label */}
      {phase === "idle" && (
        <span className="relative flex items-center justify-center gap-2.5 whitespace-nowrap">
          <FiLock className="text-sm shrink-0 text-[#D9A6A0]" />
          <span>Complete Order</span>
          <span className="opacity-45">·</span>
          <span>₹{Number(total || 0).toFixed(2)}</span>
          <FiArrowRight className="text-base shrink-0 text-[#D9A6A0] transition-transform duration-300 group-hover:translate-x-1" />
        </span>
      )}

      {/* Animated Road, Parcel & Delivery Truck */}
      {isAnimating && (
        <span className="pointer-events-none absolute inset-0" aria-hidden="true">
          <span className="lumina-road-lines" />
          <span className="lumina-parcel-box" />
          <span className="lumina-truck">
            <span className="lumina-truck-cargo">
              <span className="lumina-truck-door top" />
              <span className="lumina-truck-door bottom" />
            </span>
            <span className="lumina-truck-cab">
              <span className="lumina-truck-windshield" />
            </span>
            <span className="lumina-headlight top" />
            <span className="lumina-headlight bottom" />
          </span>
        </span>
      )}

      {/* Confirmed state */}
      {isDone && (
        <span className="relative flex items-center justify-center gap-2.5 whitespace-nowrap animate-[fadeInScale_0.25s_ease-out]">
          <span className="grid h-6 w-6 place-items-center rounded-full bg-white/20">
            <FiCheck className="text-base stroke-[3]" />
          </span>
          <span>Order Placed</span>
        </span>
      )}
    </button>
  );
}
