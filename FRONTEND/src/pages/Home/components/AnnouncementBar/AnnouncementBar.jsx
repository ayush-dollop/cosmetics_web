import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

const ANNOUNCEMENTS = [
  {
    id: 1,
    text: "COMPLIMENTARY LUXURY SAMPLES WITH ALL ORDERS ABOVE ₹1,499",
    linkText: "Shop Privilege",
    link: "/products",
  },
  {
    id: 2,
    text: "CELEBRATE YOUR GLOW · ENJOY 10% OFF YOUR FIRST ORDER WITH CODE FIRST10",
    linkText: "Claim Offer",
    link: "/products",
  },
  {
    id: 3,
    text: "EXPRESS 48-HR COUTURE DISPATCH & SIGNATURE GIFT BOXING ACROSS INDIA",
    linkText: "Explore Now",
    link: "/products",
  },
];

export default function AnnouncementBar() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (!isVisible) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % ANNOUNCEMENTS.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [isVisible]);

  if (!isVisible) return null;

  const current = ANNOUNCEMENTS[currentIndex];

  return (
    <aside
      aria-label="Promotions and Announcements"
      className="relative z-50 flex min-h-[36px] items-center justify-center bg-[#3B2926] dark:bg-[#1E1715] border-b border-transparent dark:border-[#362B27] px-9 py-1.5 text-center text-[10px] font-semibold tracking-[0.12em] text-[#FAF7F2] transition-all duration-300 sm:px-12 sm:text-[12px]"
    >
      <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
        <span className="inline-block transition-opacity duration-500">
          {current.text}
        </span>
        <span className="hidden opacity-60 sm:inline">|</span>
        <Link
          to={current.link}
          className="inline-flex items-center gap-0.5 text-[#D9A6A0] underline underline-offset-4 transition-colors duration-200 hover:text-white"
        >
          <span>{current.linkText}</span>
          <svg
            className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2.5"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </Link>
      </div>

      <button
        onClick={() => setIsVisible(false)}
        aria-label="Dismiss Announcement"
        className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[#FAF7F2]/60 transition-colors hover:text-[#FAF7F2] sm:right-4"
      >
        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" fill="none">
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </aside>
  );
}

