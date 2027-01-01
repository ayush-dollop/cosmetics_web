import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { FiX } from "react-icons/fi";
import { useToast } from "../../components/common/Toast/useToast.js";
import { addToCart } from "../../services/cartService.js";
import { FALLBACK_IMAGE, resolveImage } from "../../utils/resolveImage.js";

export default function WishlistPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [items, setItems] = useState([]);

  useEffect(() => {
    const syncWishlist = () => {
      try {
        const wishlistData = JSON.parse(localStorage.getItem("wishlist")) || [];
        setItems(wishlistData);
      } catch {
        setItems([]);
      }
    };

    syncWishlist();
    window.addEventListener("wishlist-updated", syncWishlist);
    return () => window.removeEventListener("wishlist-updated", syncWishlist);
  }, []);

  const moveToBag = async (product) => {
    try {
      await addToCart(product);
      toast.success(`${product.name} moved to your vanity bag.`);
      // Remove from wishlist
      handleRemove(product._id || product.id);
    } catch (error) {
      toast.error(error.message || "Unable to add this product to bag.");
    }
  };

  const handleRemove = (id) => {
    const updatedWishlist = items.filter((item) => (item.id || item._id) !== id);
    setItems(updatedWishlist);
    localStorage.setItem("wishlist", JSON.stringify(updatedWishlist));
    window.dispatchEvent(new Event("wishlist-updated"));
    toast.info("Removed from your curated wishlist.");
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] dark:bg-[#120E0D] text-[#242120] dark:text-[#FAF7F2] pt-8 pb-20 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-[#242120]/60 dark:text-[#D6CCC2]/70 mb-6 uppercase tracking-wider">
          <Link to="/" className="hover:text-[#3B2926] dark:hover:text-[#D9A6A0] transition">Home</Link>
          <span>/</span>
          <span className="font-bold text-[#3B2926] dark:text-[#FAF7F2]">Curated Wishlist</span>
        </nav>

        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#EDE3D8] dark:border-[#362B27] mb-8">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#D9A6A0]">
              Personal Sanctuary
            </span>
            <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#3B2926] dark:text-[#FAF7F2]">
              Your Curated Wishlist
            </h1>
            <p className="mt-1 text-xs text-[#242120]/70 dark:text-[#D6CCC2] font-light">
              Saved formulations, limited-edition releases, and timeless essentials reserved for your vanity.
            </p>
          </div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#3B2926]/70 dark:text-[#D6CCC2]">
            {items.length} {items.length === 1 ? "Formula" : "Formulas"}
          </span>
        </div>

        {items.length === 0 ? (
          /* Empty Wishlist */
          <div className="bg-white dark:bg-[#1E1715] border border-[#EDE3D8] dark:border-[#362B27] rounded-3xl p-12 sm:p-20 text-center max-w-xl mx-auto shadow-xs my-8">
            <div className="w-16 h-16 rounded-full bg-[#FAF7F2] dark:bg-[#2B221F] border border-[#EDE3D8] dark:border-[#362B27] mx-auto flex items-center justify-center text-[#D9A6A0] mb-5">
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#D9A6A0]">
              Vanity Reserve
            </span>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
              Your Wishlist is Empty
            </h2>
            <p className="mt-2 text-xs text-[#242120]/70 dark:text-[#D6CCC2] max-w-sm mx-auto mb-8 font-light leading-relaxed">
              Explore our boutique catalog and tap the heart icon on any formulation to save it here for later.
            </p>
            <button
              type="button"
              onClick={() => navigate("/products")}
              className="inline-flex items-center justify-center px-8 py-3.5 rounded-full bg-[#3B2926] dark:bg-[#D9A6A0] text-[#FAF7F2] dark:text-[#120E0D] text-xs font-bold uppercase tracking-[0.2em] hover:opacity-90 transition shadow-md hover:shadow-lg"
            >
              Discover Formulations
            </button>
          </div>
        ) : (
          /* Wishlist Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {items.map((item) => {
              const productId = item.id || item._id;
              const price = Number(item.price) || 0;
              const originalPrice = Number(item.originalPrice) || 0;
              const discount = originalPrice > price
                ? Math.round(((originalPrice - price) / originalPrice) * 100)
                : 0;

              return (
                <div
                  key={productId}
                  className="bg-white dark:bg-[#1E1715] border border-[#EDE3D8] dark:border-[#362B27] rounded-2xl overflow-hidden shadow-xs transition hover:border-[#3B2926]/40 dark:hover:border-[#D9A6A0]/50 flex flex-col justify-between group"
                >
                  <div className="relative p-5 bg-[#FAF7F2]/50 dark:bg-[#16110F]">
                    {/* Remove Wishlist Button */}
                    <button
                      type="button"
                      onClick={() => handleRemove(productId)}
                      aria-label="Remove formulation"
                      className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-white/90 dark:bg-[#221A18] border border-[#EDE3D8] dark:border-[#362B27] flex items-center justify-center text-[#242120]/50 dark:text-[#D6CCC2] hover:text-rose-600 transition shadow-2xs"
                    >
                      <FiX className="text-sm" />
                    </button>

                    {/* Image */}
                    <div
                      className="h-56 w-full flex items-center justify-center cursor-pointer overflow-hidden"
                      onClick={() => navigate(`/products/${productId}`)}
                    >
                      <img
                        src={resolveImage(item.image)}
                        alt={item.name}
                        className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
                        onError={(e) => {
                          e.target.src = FALLBACK_IMAGE;
                        }}
                      />
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-[#D9A6A0]">
                        {item.brand || "Lumina Atelier"}
                      </span>
                      <h3
                        onClick={() => navigate(`/products/${productId}`)}
                        className="mt-1 font-serif text-base font-semibold text-[#3B2926] dark:text-[#FAF7F2] cursor-pointer hover:text-[#D9A6A0] transition line-clamp-2"
                      >
                        {item.name}
                      </h3>
                      <div className="mt-3 flex items-baseline gap-2">
                        <span className="font-serif text-lg font-bold text-[#3B2926] dark:text-[#FAF7F2]">
                          ₹{price.toLocaleString("en-IN")}
                        </span>
                        {originalPrice > price && (
                          <del className="text-xs text-[#242120]/40 dark:text-[#9E9188] line-through">
                            ₹{originalPrice.toLocaleString("en-IN")}
                          </del>
                        )}
                        {discount > 0 && (
                          <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-full border border-emerald-100 dark:border-emerald-800">
                            {discount}% OFF
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Move to Bag Button */}
                    <button
                      type="button"
                      onClick={() => moveToBag(item)}
                      className="mt-5 w-full py-2.5 rounded-full bg-[#3B2926] dark:bg-[#D9A6A0] text-[#FAF7F2] dark:text-[#120E0D] text-xs font-bold uppercase tracking-wider hover:opacity-90 transition shadow-xs flex items-center justify-center gap-2"
                    >
                      <span>Move to Vanity Bag</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
