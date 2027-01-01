import { useEffect, useState } from "react";
import { get } from "../../../../services/api";
import { resolveImage, FALLBACK_IMAGE } from "../../../../utils/resolveImage.js";

export default function CustomerReviewsSection() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    get("/reviews/featured")
      .then((res) => {
        const list = res?.data || [];
        if (active) setReviews(list);
      })
      .catch(() => {
        if (active) setReviews([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (!loading && reviews.length === 0) {
    return null; // Do not show section if no reviews exist
  }

  return (
    <section className="bg-[#FAF7F2] dark:bg-[#120E0D] py-20 lg:py-28 border-t border-[#EDE3D8] dark:border-[#362B27] transition-colors">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12">
        {/* Section Header */}
        <div className="flex flex-col items-center text-center">
          <span className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#D9A6A0]">
            Verified Community Words
          </span>
          <h2 className="mt-2 font-serif text-3xl font-normal tracking-tight text-[#3B2926] dark:text-[#FAF7F2] sm:text-4xl md:text-5xl">
            Loved By Beauty Enthusiasts
          </h2>
          <p className="mt-3 max-w-xl text-sm text-[#242120]/75 dark:text-[#D6CCC2] sm:text-base">
            Real feedback from verified purchasers who made Lumina a cornerstone of their daily ritual.
          </p>
        </div>

        {/* Reviews Grid */}
        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {reviews.map((rev) => {
            const reviewerName = rev.user?.name || "Verified Customer";
            const reviewerAvatar = rev.user?.avatar;
            const productName = rev.product?.name || "Luxury Beauty Essential";
            const initials = reviewerName
              .split(" ")
              .map((n) => n[0])
              .join("")
              .slice(0, 2)
              .toUpperCase();

            return (
              <div
                key={rev._id}
                className="flex flex-col justify-between rounded-2xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] p-6 sm:p-8 shadow-sm transition-all duration-300 hover:shadow-lg"
              >
                <div>
                  {/* Rating Stars & Verified Badge */}
                  <div className="flex items-center justify-between">
                    <div className="flex text-amber-500 text-sm">
                      {"★".repeat(rev.rating || 5)}
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#FAF7F2] dark:bg-[#2B221F] px-2.5 py-1 text-[10px] font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
                      <svg className="h-3 w-3 text-emerald-600" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      Verified Buyer
                    </span>
                  </div>

                  {/* Title & Comment */}
                  <h3 className="mt-4 font-serif text-base font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
                    &ldquo;{rev.title}&rdquo;
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#242120]/75 dark:text-[#D6CCC2]">
                    {rev.comment}
                  </p>
                </div>

                {/* Footer Reviewer & Product Info */}
                <div className="mt-6 flex items-center gap-3.5 border-t border-[#EDE3D8] dark:border-[#362B27] pt-4">
                  {reviewerAvatar ? (
                    <img
                      src={resolveImage(reviewerAvatar)}
                      alt={reviewerName}
                      onError={(e) => {
                        e.target.src = FALLBACK_IMAGE;
                      }}
                      className="h-11 w-11 rounded-full object-cover bg-[#FAF7F2] dark:bg-[#2B221F] border border-[#EDE3D8] dark:border-[#362B27]"
                    />
                  ) : (
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#3B2926] dark:bg-[#D9A6A0] text-xs font-bold text-[#FAF7F2] dark:text-[#120E0D] border border-[#EDE3D8] dark:border-[#362B27]">
                      {initials}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <h4 className="text-xs font-bold text-[#3B2926] dark:text-[#FAF7F2] truncate">
                      {reviewerName}
                    </h4>
                    <p className="truncate text-[11px] text-[#242120]/60 dark:text-[#9E9188]">
                      Purchased: {productName}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

