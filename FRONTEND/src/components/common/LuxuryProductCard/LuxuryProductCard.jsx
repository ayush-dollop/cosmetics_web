import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { addToCart } from "../../../services/cartService.js";
import { useToast } from "../Toast/useToast.js";
import { resolveImage, FALLBACK_IMAGE } from "../../../utils/resolveImage.js";

export default function LuxuryProductCard({ product, badgeText }) {
  const navigate = useNavigate();
  const toast = useToast();
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  const productId = product._id || product.id;
  const name = product.name || product.title;
  const brand = product.brand || "Lumina Beauty";
  const price = Number(product.price) || 0;
  const originalPrice = Number(product.originalPrice) || 0;
  const discount =
    originalPrice > price
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : 0;

  // Check wishlist state from localStorage
  useEffect(() => {
    try {
      const wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
      const found = wishlist.some((item) => (item._id || item.id) === productId);
      setIsWishlisted(found);
    } catch {
      setIsWishlisted(false);
    }
  }, [productId]);

  const handleWishlistToggle = (e) => {
    e.stopPropagation();
    try {
      const wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
      const index = wishlist.findIndex((item) => (item._id || item.id) === productId);

      let updated;
      if (index > -1) {
        updated = wishlist.filter((item) => (item._id || item.id) !== productId);
        setIsWishlisted(false);
        toast.info(`${name} removed from wishlist`);
      } else {
        updated = [...wishlist, product];
        setIsWishlisted(true);
        toast.success(`${name} added to wishlist`);
      }

      localStorage.setItem("wishlist", JSON.stringify(updated));
      window.dispatchEvent(new Event("wishlist-updated"));
    } catch {
      toast.error("Unable to update wishlist");
    }
  };

  const handleAddToCart = async (e) => {
    e.stopPropagation();
    try {
      setIsAdding(true);
      await addToCart(product);
      toast.success(`${name} added to your bag`);
    } catch (error) {
      toast.error(error.message || "Failed to add item to bag");
    } finally {
      setIsAdding(false);
    }
  };

  const handleCardClick = () => {
    navigate(`/products/${productId}`);
  };

  return (
    <article
      onClick={handleCardClick}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#EDE3D8] bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#D9A6A0]/50 hover:shadow-xl cursor-pointer"
    >
      {/* Product Image Frame */}
      <div className="relative aspect-square w-full overflow-hidden bg-[#FAF7F2] p-6">
        <img
          src={resolveImage(product.image)}
          alt={name}
          loading="lazy"
          onError={(e) => {
            e.target.src = FALLBACK_IMAGE;
          }}
          className="h-full w-full object-contain transition-transform duration-500 ease-out group-hover:scale-108"
        />

        {/* Top Badges */}
        <div className="absolute left-3 top-3 flex flex-col gap-1.5 z-10">
          {badgeText && (
            <span className="rounded-full bg-[#3B2926] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#FAF7F2]">
              {badgeText}
            </span>
          )}
          {discount > 0 && (
            <span className="rounded-full bg-[#D9A6A0] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#3B2926]">
              {discount}% Off
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={handleWishlistToggle}
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#3B2926] shadow-sm backdrop-blur-sm transition-all duration-200 hover:scale-110 hover:bg-white"
        >
          <svg
            className={`h-4 w-4 transition-colors ${
              isWishlisted ? "fill-[#D9A6A0] text-[#D9A6A0]" : "fill-none text-[#3B2926]"
            }`}
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"
            />
          </svg>
        </button>
      </div>

      {/* Product Information */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#D9A6A0]">
          {brand}
        </span>
        <h3 className="mt-1 line-clamp-2 min-h-[40px] font-serif text-[15px] font-medium leading-snug text-[#3B2926] transition-colors group-hover:text-[#D9A6A0]">
          {name}
        </h3>

        {/* Rating */}
        <div className="mt-2 flex items-center gap-1.5 text-xs text-[#242120]/70">
          <div className="flex text-amber-500">
            {"★".repeat(Math.round(product.rating || 5))}
            {"☆".repeat(5 - Math.round(product.rating || 5))}
          </div>
          <span className="font-semibold">{Number(product.rating || 4.8).toFixed(1)}</span>
        </div>

        {/* Price & Action */}
        <div className="mt-auto pt-4 flex items-center justify-between border-t border-[#EDE3D8]">
          <div className="flex flex-col">
            <span className="text-base font-bold text-[#3B2926] sm:text-lg">
              ₹{price.toLocaleString("en-IN")}
            </span>
            {originalPrice > price && (
              <span className="text-xs text-[#242120]/50 line-through">
                ₹{originalPrice.toLocaleString("en-IN")}
              </span>
            )}
          </div>

          <button
            onClick={handleAddToCart}
            disabled={isAdding}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#3B2926] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#FAF7F2] transition-all hover:bg-[#242120] hover:shadow-md active:scale-95 disabled:opacity-50"
          >
            <span>{isAdding ? "..." : "Add"}</span>
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
          </button>
        </div>
      </div>
    </article>
  );
}

