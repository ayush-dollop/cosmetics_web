import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useToast } from "../../components/common/Toast/useToast.js";
import { useAuth } from "../../context/useAuth.js";
import { addToCart } from "../../services/cartService.js";
import { get, post } from "../../services/api.js";
import { getProductById, getProducts } from "../../services/productService";
import { resolveImage } from "../../utils/resolveImage.js";
import LuxuryProductCard from "../../components/common/LuxuryProductCard/LuxuryProductCard.jsx";

const getProductImages = (product) => {
  const gallery = Array.isArray(product?.images) ? product.images : [];
  const combined = [product?.image, ...gallery].filter(
    (image) => typeof image === "string" && image.trim(),
  );
  return [...new Set(combined)];
};

export default function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { isAuthenticated } = useAuth();
  const requestIdRef = useRef(0);
  const [product, setProduct] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  // Reviews & Related Products state
  const [reviews, setReviews] = useState([]);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchProduct = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    setLoading(true);
    setError("");
    setSelectedImage(0);
    setQuantity(1);

    try {
      const response = await getProductById(id);
      if (requestId !== requestIdRef.current) return;

      const fetchedProduct = response?.data?.product || response?.data;
      if (!fetchedProduct) {
        throw new Error("Product not found.");
      }

      setProduct(fetchedProduct);
      setSelectedImage(0);
      setSelectedVariantIdx(0);
      setQuantity(1);

      // Check wishlist
      try {
        const wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
        const found = wishlist.some(
          (item) => (item._id || item.id) === (fetchedProduct._id || fetchedProduct.id),
        );
        setIsWishlisted(found);
      } catch {
        setIsWishlisted(false);
      }

      // Fetch product reviews & related formulations
      get(`/reviews/product/${id}`)
        .then((revRes) => {
          if (requestId === requestIdRef.current) {
            setReviews(revRes?.data || []);
          }
        })
        .catch(() => {
          if (requestId === requestIdRef.current) setReviews([]);
        });

      getProducts({ category: fetchedProduct.category, limit: 5 })
        .then((relRes) => {
          if (requestId !== requestIdRef.current) return;
          const items = (relRes?.data || []).filter(
            (p) => (p._id || p.id) !== (fetchedProduct._id || fetchedProduct.id),
          );
          setRelatedProducts(items.slice(0, 4));
        })
        .catch(() => {
          if (requestId === requestIdRef.current) setRelatedProducts([]);
        });
    } catch (fetchError) {
      if (requestId !== requestIdRef.current) return;
      setProduct(null);
      setError(fetchError.message || "Unable to load this formulation.");
    } finally {
      if (requestId === requestIdRef.current) setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchProduct();
    return () => {
      requestIdRef.current += 1;
    };
  }, [fetchProduct]);

  const images = useMemo(() => {
    if (!product) return [];
    const sourceImages = getProductImages(product);
    return sourceImages.length > 0 ? sourceImages : [""];
  }, [product]);

  const variants = useMemo(
    () => (Array.isArray(product?.variants) ? product.variants : []),
    [product],
  );
  const activeVariant = variants[selectedVariantIdx] || null;
  const activePrice = Number(activeVariant?.price ?? product?.price ?? 0);
  const activeStock = Number(activeVariant?.stock ?? product?.stock ?? 0);

  const discount = useMemo(() => {
    if (!product?.originalPrice || !activePrice) return 0;
    if (product.originalPrice <= activePrice) return 0;
    return Math.round(
      ((product.originalPrice - activePrice) / product.originalPrice) * 100,
    );
  }, [product, activePrice]);

  const maxOrderQty = Math.max(1, Math.min(10, activeStock || 1));
  const isAvailable = activeStock > 0;

  const handleAddToCart = async () => {
    if (!product || !isAvailable || isAdding) return;
    setIsAdding(true);
    try {
      const cartItemPayload = activeVariant
        ? {
            ...product,
            price: activePrice,
            name: `${product.name} (${activeVariant.label})`,
          }
        : product;
      await addToCart(cartItemPayload, quantity);
      toast.success(`${cartItemPayload.name} (×${quantity}) added to your vanity bag.`);
    } catch (err) {
      toast.error(err.message || "Unable to add this product to bag.");
    } finally {
      setIsAdding(false);
    }
  };

  const handleBuyNow = async () => {
    if (!product || !isAvailable) return;
    try {
      const cartItemPayload = activeVariant
        ? {
            ...product,
            price: activePrice,
            name: `${product.name} (${activeVariant.label})`,
          }
        : product;
      await addToCart(cartItemPayload, quantity);
      navigate("/cart");
    } catch (err) {
      toast.error(err.message || "Unable to proceed to checkout.");
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    if (!reviewComment.trim()) {
      toast.error("Please write a brief review comment.");
      return;
    }
    try {
      setSubmittingReview(true);
      const res = await post(`/reviews/product/${id}`, {
        rating: reviewRating,
        title: reviewTitle.trim() || "Verified Review",
        comment: reviewComment.trim(),
      });
      if (res?.data) {
        setReviews((prev) => {
          const withoutSame = prev.filter((r) => r._id !== res.data._id);
          return [res.data, ...withoutSame];
        });
      }
      setReviewTitle("");
      setReviewComment("");
      toast.success("Thank you! Your review has been published.");
    } catch (err) {
      toast.error(err.message || "Unable to submit review.");
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleToggleWishlist = () => {
    if (!product) return;
    try {
      const wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
      const prodId = product._id || product.id;
      const index = wishlist.findIndex((item) => (item._id || item.id) === prodId);

      let updated;
      if (index > -1) {
        updated = wishlist.filter((item) => (item._id || item.id) !== prodId);
        setIsWishlisted(false);
        toast.info("Removed from wishlist.");
      } else {
        updated = [...wishlist, product];
        setIsWishlisted(true);
        toast.success("Added to your curated wishlist.");
      }
      localStorage.setItem("wishlist", JSON.stringify(updated));
      window.dispatchEvent(new Event("wishlist-updated"));
    } catch {
      toast.error("Unable to update wishlist.");
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#FAF7F2] dark:bg-[#120E0D] text-[#242120] dark:text-[#FAF7F2] py-20 flex items-center justify-center transition-colors">
        <div className="text-center">
          <div className="w-10 h-10 border-2 border-[#3B2926] dark:border-[#D9A6A0] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-xs uppercase tracking-widest text-[#242120]/60 dark:text-[#D6CCC2] font-medium">
            Preparing Formulation Details...
          </p>
        </div>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="min-h-screen bg-[#FAF7F2] dark:bg-[#120E0D] text-[#242120] dark:text-[#FAF7F2] py-20 px-4 flex items-center justify-center transition-colors">
        <div className="max-w-md mx-auto text-center bg-white dark:bg-[#1E1715] border border-[#EDE3D8] dark:border-[#362B27] rounded-3xl p-10 shadow-xs">
          <div className="w-12 h-12 rounded-full bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto mb-4">
            ✕
          </div>
          <h1 className="font-serif text-2xl font-semibold text-[#3B2926] dark:text-[#FAF7F2] mb-2">
            Formulation Not Found
          </h1>
          <p className="text-xs text-[#242120]/70 dark:text-[#D6CCC2] mb-6">
            {error || "This product may have been archived or is temporarily unavailable."}
          </p>
          <div className="flex justify-center gap-3">
            <button
              type="button"
              onClick={fetchProduct}
              className="px-5 py-2.5 rounded-full border border-[#EDE3D8] dark:border-[#362B27] text-xs font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2] hover:bg-[#FAF7F2] dark:hover:bg-[#2B221F]"
            >
              Retry
            </button>
            <Link
              to="/products"
              className="px-5 py-2.5 rounded-full bg-[#3B2926] dark:bg-[#D9A6A0] text-[#FAF7F2] dark:text-[#120E0D] text-xs font-bold uppercase tracking-wider hover:opacity-90"
            >
              Browse Boutique
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FAF7F2] dark:bg-[#120E0D] text-[#242120] dark:text-[#FAF7F2] pt-8 pb-20 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-[#242120]/60 dark:text-[#D6CCC2]/70 mb-6 uppercase tracking-wider">
          <Link to="/" className="hover:text-[#3B2926] dark:hover:text-[#D9A6A0] transition">Home</Link>
          <span>/</span>
          <Link to="/products" className="hover:text-[#3B2926] dark:hover:text-[#D9A6A0] transition">Boutique</Link>
          <span>/</span>
          <span className="font-bold text-[#3B2926] dark:text-[#FAF7F2] line-clamp-1">{product.name}</span>
        </nav>

        {/* Back Link Pill Button */}
        <button
          type="button"
          onClick={() => {
            if (window.history.length > 1) {
              navigate(-1);
            } else {
              navigate("/products");
            }
          }}
          className="inline-flex items-center gap-2 rounded-full border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2] shadow-2xs hover:border-[#D9A6A0] hover:bg-[#FAF7F2] dark:hover:bg-[#2B221F] transition mb-8 group cursor-pointer"
        >
          <svg className="w-4 h-4 transition-transform group-hover:-translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          <span>Return to Catalog</span>
        </button>

        {/* Two-Column Product Detail Layout */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
          {/* Left Column: Sticky Image Gallery */}
          <div className="lg:col-span-6 xl:col-span-7 space-y-4 lg:sticky lg:top-28">
            <div className="relative rounded-3xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] p-6 sm:p-12 min-h-[280px] sm:min-h-[460px] flex items-center justify-center overflow-hidden shadow-xs group">
              <img
                key={`${product._id || id}-${selectedImage}`}
                src={resolveImage(images[selectedImage])}
                alt={product.name}
                decoding="async"
                className="max-h-[360px] sm:max-h-[440px] w-full object-contain transition-transform duration-700 group-hover:scale-108"
                onError={(event) => {
                  event.currentTarget.src = resolveImage();
                }}
              />
              {discount > 0 && (
                <span className="absolute top-6 left-6 px-3 py-1.5 rounded-full bg-[#3B2926] dark:bg-[#D9A6A0] text-[#FAF7F2] dark:text-[#120E0D] text-[10px] font-bold uppercase tracking-widest shadow-sm">
                  {discount}% Savings
                </span>
              )}
              {/* Wishlist quick toggle button */}
              <button
                type="button"
                onClick={handleToggleWishlist}
                aria-label="Save to Wishlist"
                className={`absolute top-6 right-6 w-10 h-10 rounded-full border border-[#EDE3D8] dark:border-[#362B27] flex items-center justify-center shadow-xs transition-colors ${
                  isWishlisted
                    ? "bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-800"
                    : "bg-white dark:bg-[#2B221F] text-[#242120]/60 dark:text-[#FAF7F2] hover:text-[#3B2926]"
                }`}
              >
                <svg className="w-5 h-5" fill={isWishlisted ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </button>
            </div>

            {/* Thumbnail Navigation */}
            {images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2">
                {images.map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    type="button"
                    onClick={() => setSelectedImage(index)}
                    aria-label={`View formulation preview ${index + 1}`}
                    className={`shrink-0 w-20 h-20 rounded-2xl border p-2 bg-white dark:bg-[#1E1715] transition cursor-pointer overflow-hidden ${
                      selectedImage === index
                        ? "border-[#3B2926] dark:border-[#D9A6A0] ring-1 ring-[#3B2926] dark:ring-[#D9A6A0]"
                        : "border-[#EDE3D8] dark:border-[#362B27] opacity-70 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={resolveImage(image)}
                      alt=""
                      className="w-full h-full object-contain"
                      onError={(event) => {
                        event.currentTarget.src = resolveImage();
                      }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Editorial Copy & Actions */}
          <article className="lg:col-span-6 xl:col-span-5 bg-white dark:bg-[#1E1715] border border-[#EDE3D8] dark:border-[#362B27] rounded-3xl p-6 sm:p-10 shadow-xs">
            {/* Formulator / Brand */}
            <span className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#D9A6A0]">
              {product.brand || "Lumina Atelier"}
            </span>

            {/* Product Title */}
            <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#3B2926] dark:text-[#FAF7F2] leading-tight">
              {product.name}
            </h1>

            {/* Category tag & ratings */}
            <div className="mt-4 flex items-center justify-between gap-4 pb-5 border-b border-[#EDE3D8] dark:border-[#362B27]">
              <span className="text-xs uppercase tracking-wider text-[#242120]/60 dark:text-[#D6CCC2]">
                Category: <strong className="text-[#3B2926] dark:text-[#FAF7F2]">{product.category || "Cosmetics"}</strong>
              </span>

              <div className="flex items-center gap-1.5 text-xs text-[#242120]/70 dark:text-[#D6CCC2]">
                <span className="flex items-center gap-1 text-amber-500 font-bold">
                  ★ {Number(product.rating || 4.8).toFixed(1)}
                </span>
                <span className="text-[#EDE3D8] dark:text-[#362B27]">•</span>
                <span>{reviews.length > 0 ? `${reviews.length} Reviews` : "Verified Reviews"}</span>
              </div>
            </div>

            {/* Price & Stock */}
            <div className="my-6">
              <div className="flex items-baseline gap-3">
                <span className="font-serif text-3xl font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
                  ₹{activePrice.toLocaleString("en-IN")}
                </span>
                {product.originalPrice > activePrice && (
                  <del className="text-base text-[#242120]/40 dark:text-[#9E9188] line-through">
                    ₹{Number(product.originalPrice).toLocaleString("en-IN")}
                  </del>
                )}
                {discount > 0 && (
                  <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-0.5 rounded-full border border-emerald-100 dark:border-emerald-800">
                    Save {discount}%
                  </span>
                )}
              </div>

              {/* In-Stock Indicator */}
              <div className="mt-3 flex items-center gap-2 text-xs font-medium">
                <span className={`w-2 h-2 rounded-full ${isAvailable ? "bg-emerald-500 animate-pulse" : "bg-rose-500"}`} />
                <span className={isAvailable ? "text-emerald-800 dark:text-emerald-300" : "text-rose-800 dark:text-rose-400"}>
                  {isAvailable
                    ? `Complimentary delivery on ₹1,499+ • ${activeStock} units ready to ship`
                    : "Temporarily out of stock"}
                </span>
              </div>
            </div>

            {/* Shade / Size Variants */}
            {variants.length > 0 && (
              <div className="mb-6">
                <p className="text-xs font-bold uppercase tracking-widest text-[#3B2926] dark:text-[#FAF7F2] mb-2.5">
                  Select Shade / Size: <span className="text-[#D9A6A0]">{activeVariant?.label}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {variants.map((v, idx) => (
                    <button
                      key={v.sku || v.label || idx}
                      type="button"
                      onClick={() => {
                        setSelectedVariantIdx(idx);
                        setQuantity(1);
                      }}
                      className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                        selectedVariantIdx === idx
                          ? "border-[#3B2926] dark:border-[#D9A6A0] bg-[#3B2926] dark:bg-[#D9A6A0] text-[#FAF7F2] dark:text-[#120E0D]"
                          : "border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2] dark:bg-[#120E0D] text-[#3B2926] dark:text-[#FAF7F2] hover:border-[#D9A6A0]"
                      }`}
                    >
                      {v.colorHex && (
                        <span
                          className="h-3 w-3 rounded-full border border-black/15"
                          style={{ backgroundColor: v.colorHex }}
                        />
                      )}
                      <span>{v.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Description */}
            <div className="mb-6 space-y-4">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-widest text-[#3B2926] dark:text-[#FAF7F2] mb-2">
                  Formulation Story & Ritual
                </h3>
                <p className="text-xs text-[#242120]/80 dark:text-[#D6CCC2] leading-relaxed font-light whitespace-pre-line">
                  {product.description ||
                    "A meticulously balanced cosmetic formulation crafted with clean, bio-compatible botanicals and clinical actives to enhance your natural radiance."}
                </p>
              </div>
              {product.ingredients && (
                <div className="rounded-xl border border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2] dark:bg-[#120E0D] p-3">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#D9A6A0] mb-1">
                    Key Ingredients
                  </h4>
                  <p className="text-xs text-[#242120]/75 dark:text-[#D6CCC2]">{product.ingredients}</p>
                </div>
              )}
              {product.usageInstructions && (
                <div className="rounded-xl border border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2] dark:bg-[#120E0D] p-3">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#D9A6A0] mb-1">
                    How to Apply
                  </h4>
                  <p className="text-xs text-[#242120]/75 dark:text-[#D6CCC2]">{product.usageInstructions}</p>
                </div>
              )}
            </div>

            {/* Quantity Selector */}
            {isAvailable && (
              <div className="mb-6 flex items-center justify-between rounded-2xl border border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2] dark:bg-[#120E0D] px-4 py-2.5">
                <span className="text-xs font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2]">
                  Quantity
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    className="w-7 h-7 rounded-full border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] text-xs font-bold text-[#3B2926] dark:text-[#FAF7F2] disabled:opacity-40"
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <span className="text-sm font-bold w-6 text-center text-[#3B2926] dark:text-[#FAF7F2]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(maxOrderQty, q + 1))}
                    disabled={quantity >= maxOrderQty}
                    className="w-7 h-7 rounded-full border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] text-xs font-bold text-[#3B2926] dark:text-[#FAF7F2] disabled:opacity-40"
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="space-y-3">
              <button
                type="button"
                disabled={!isAvailable || isAdding}
                onClick={handleAddToCart}
                className="w-full h-12 rounded-full bg-[#3B2926] dark:bg-[#D9A6A0] text-[#FAF7F2] dark:text-[#120E0D] text-xs font-bold uppercase tracking-[0.2em] shadow-md hover:bg-[#242120] dark:hover:bg-[#EDE3D8] hover:shadow-lg disabled:opacity-40 transition-all active:scale-[0.99] flex items-center justify-center gap-2"
              >
                {isAdding ? (
                  <span>Adding to Vanity...</span>
                ) : (
                  <span>{isAvailable ? "Add to Vanity Bag" : "Currently Unavailable"}</span>
                )}
              </button>

              <button
                type="button"
                disabled={!isAvailable}
                onClick={handleBuyNow}
                className="w-full h-12 rounded-full border border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2] dark:bg-[#120E0D] text-[#3B2926] dark:text-[#FAF7F2] text-xs font-bold uppercase tracking-[0.2em] hover:bg-[#EDE3D8]/50 dark:hover:bg-[#2B221F] transition-all disabled:opacity-40"
              >
                Immediate Checkout
              </button>
            </div>

            {/* Luxury Assurances */}
            <div className="mt-8 pt-6 border-t border-[#EDE3D8] dark:border-[#362B27] space-y-2.5 text-[11px] text-[#242120]/70 dark:text-[#D6CCC2]">
              <div className="flex items-center gap-2.5">
                <span className="text-[#D9A6A0]">✦</span>
                <span>Complimentary gift box & 2 luxury samples on orders above ₹1,499</span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="text-[#D9A6A0]">✦</span>
                <span>Dermatologically tested, cruelty-free, and paraben-free</span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="text-[#D9A6A0]">✦</span>
                <span>Express courier with tamper-evident seal and real-time tracking</span>
              </div>
            </div>
          </article>
        </section>

        {/* Customer Reviews Section */}
        <section className="mt-16 pt-12 border-t border-[#EDE3D8] dark:border-[#362B27]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-5">
              <span className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#D9A6A0]">
                Community Impressions
              </span>
              <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
                Client Reviews ({reviews.length})
              </h2>
              <p className="mt-1 text-xs text-[#242120]/70 dark:text-[#D6CCC2] mb-6">
                Share your ritual experience with this formulation.
              </p>

              <form
                onSubmit={handleSubmitReview}
                className="rounded-2xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] p-6 space-y-4 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2]">
                    Your Rating
                  </span>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
                        className={`text-lg transition ${
                          star <= reviewRating ? "text-amber-500" : "text-slate-300 dark:text-slate-600"
                        }`}
                        aria-label={`Rate ${star} stars`}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  type="text"
                  placeholder="Headline (e.g. Silky finish & glowing)"
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  className="h-10 w-full rounded-xl border border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2] dark:bg-[#120E0D] px-3.5 text-xs text-[#242120] dark:text-[#FAF7F2] outline-none focus:border-[#3B2926] dark:focus:border-[#D9A6A0]"
                />
                <textarea
                  rows={3}
                  placeholder={isAuthenticated ? "Describe the texture, pigment, or skin feel..." : "Sign in to publish your review..."}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  className="w-full rounded-xl border border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2] dark:bg-[#120E0D] p-3.5 text-xs text-[#242120] dark:text-[#FAF7F2] outline-none focus:border-[#3B2926] dark:focus:border-[#D9A6A0]"
                />
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="w-full h-10 rounded-full bg-[#3B2926] dark:bg-[#D9A6A0] text-[#FAF7F2] dark:text-[#120E0D] text-xs font-bold uppercase tracking-wider hover:opacity-90 transition disabled:opacity-50"
                >
                  {isAuthenticated
                    ? submittingReview
                      ? "Publishing..."
                      : "Submit Review"
                    : "Sign In to Review"}
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 space-y-4">
              {reviews.length === 0 ? (
                <div className="rounded-2xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] p-10 text-center text-xs text-[#242120]/60 dark:text-[#D6CCC2]">
                  No reviews yet. Be the first to review {product.name}!
                </div>
              ) : (
                reviews.map((rev) => (
                  <div
                    key={rev._id}
                    className="rounded-2xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] p-5 shadow-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#3B2926] dark:text-[#FAF7F2]">
                        {rev.user?.name || "Verified Client"}
                      </span>
                      <span className="text-amber-500 text-xs">
                        {"★".repeat(rev.rating || 5)}
                      </span>
                    </div>
                    {rev.title && (
                      <h4 className="mt-1.5 font-serif text-sm font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
                        {rev.title}
                      </h4>
                    )}
                    <p className="mt-1 text-xs text-[#242120]/75 dark:text-[#D6CCC2] leading-relaxed">
                      {rev.comment}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        {/* Related Formulations */}
        {relatedProducts.length > 0 && (
          <section className="mt-16 pt-12 border-t border-[#EDE3D8] dark:border-[#362B27]">
            <div className="mb-8 flex items-end justify-between gap-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#D9A6A0]">
                  Complete Your Ritual
                </span>
                <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
                  You May Also Like
                </h2>
              </div>
              <Link
                to={`/products?category=${encodeURIComponent(product.category || "")}`}
                className="text-xs font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#D9A6A0] underline hover:opacity-80"
              >
                View All
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((item) => (
                <LuxuryProductCard key={item._id || item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
