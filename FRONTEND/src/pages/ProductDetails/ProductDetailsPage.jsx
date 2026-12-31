import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useToast } from "../../components/common/Toast/useToast.js";
import { addToCart } from "../../services/cartService.js";
import { getProductById } from "../../services/productService";
import { resolveImage } from "../../utils/resolveImage.js";

const getProductImages = (product) => {
  const source = Array.isArray(product?.images)
    ? product.images
    : product?.image
      ? [product.image]
      : [];

  return source.filter((image) => typeof image === "string" && image.trim());
};

export default function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const requestIdRef = useRef(0);
  const [product, setProduct] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  const fetchProduct = async () => {
    const requestId = ++requestIdRef.current;
    setLoading(true);
    setError("");

    try {
      const response = await getProductById(id);
      if (requestId !== requestIdRef.current) return;

      const fetchedProduct = response?.data?.product || response?.data;
      if (!fetchedProduct) {
        throw new Error("Product not found.");
      }

      setProduct(fetchedProduct);
      setSelectedImage(0);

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
    } catch (fetchError) {
      if (requestId !== requestIdRef.current) return;
      setProduct(null);
      setError(fetchError.message || "Unable to load this formulation.");
    } finally {
      if (requestId === requestIdRef.current) setLoading(false);
    }
  };

  useEffect(() => {
    fetchProduct();
    return () => {
      requestIdRef.current += 1;
    };
  }, [id]);

  const images = useMemo(() => {
    if (!product) return [];
    const sourceImages = getProductImages(product);
    return sourceImages.length > 0 ? sourceImages : [""];
  }, [product]);

  const discount = useMemo(() => {
    if (!product?.originalPrice || !product?.price) return 0;
    if (product.originalPrice <= product.price) return 0;
    return Math.round(
      ((product.originalPrice - product.price) / product.originalPrice) * 100,
    );
  }, [product]);

  const isAvailable = (product?.stock ?? 0) > 0;

  const handleAddToCart = async () => {
    if (!product || !isAvailable || isAdding) return;
    setIsAdding(true);
    try {
      await addToCart(product);
      toast.success(`${product.name} added to your vanity bag.`);
    } catch (err) {
      toast.error(err.message || "Unable to add this product to bag.");
    } finally {
      setIsAdding(false);
    }
  };

  const handleBuyNow = async () => {
    if (!product || !isAvailable) return;
    try {
      await addToCart(product);
      navigate("/cart");
    } catch (err) {
      toast.error(err.message || "Unable to proceed to checkout.");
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
      <main className="min-h-screen bg-[#FAF7F2] text-[#242120] pt-28 pb-16 flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-2 border-[#3B2926] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-xs uppercase tracking-widest text-[#242120]/60 font-medium">
            Preparing Formulation Details...
          </p>
        </div>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="min-h-screen bg-[#FAF7F2] text-[#242120] pt-28 pb-16 flex items-center justify-center">
        <div className="max-w-md mx-auto text-center bg-white border border-[#EDE3D8] rounded-3xl p-10 shadow-xs">
          <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-4">
            ✕
          </div>
          <h1 className="font-serif text-2xl font-semibold text-[#3B2926] mb-2">
            Formulation Not Found
          </h1>
          <p className="text-xs text-[#242120]/70 mb-6">
            {error || "This product may have been archived or is temporarily unavailable."}
          </p>
          <div className="flex justify-center gap-3">
            <button
              type="button"
              onClick={fetchProduct}
              className="px-5 py-2.5 rounded-full border border-[#EDE3D8] text-xs font-bold uppercase tracking-wider text-[#3B2926] hover:bg-[#FAF7F2]"
            >
              Retry
            </button>
            <Link
              to="/products"
              className="px-5 py-2.5 rounded-full bg-[#3B2926] text-[#FAF7F2] text-xs font-bold uppercase tracking-wider hover:bg-[#242120]"
            >
              Browse Boutique
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FAF7F2] text-[#242120] pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-[#242120]/60 mb-6 uppercase tracking-wider">
          <Link to="/" className="hover:text-[#3B2926] transition">Home</Link>
          <span>/</span>
          <Link to="/products" className="hover:text-[#3B2926] transition">Boutique</Link>
          <span>/</span>
          <span className="font-bold text-[#3B2926] line-clamp-1">{product.name}</span>
        </nav>

        {/* Back Link */}
        <button
          type="button"
          onClick={() => navigate("/products")}
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#3B2926]/75 hover:text-[#3B2926] transition mb-8 group bg-transparent border-none cursor-pointer p-0"
        >
          <svg className="w-4 h-4 transition-transform group-hover:-translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          <span>Return to Catalog</span>
        </button>

        {/* Two-Column Product Detail Layout */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Column: Image Gallery */}
          <div className="lg:col-span-6 xl:col-span-7 space-y-4">
            <div className="relative rounded-3xl border border-[#EDE3D8] bg-white p-8 sm:p-12 min-h-[440px] sm:min-h-[520px] flex items-center justify-center overflow-hidden shadow-xs">
              <img
                src={resolveImage(images[selectedImage])}
                alt={product.name}
                decoding="async"
                className="max-h-[460px] w-full object-contain transition-transform duration-700 hover:scale-105"
                onError={(event) => {
                  event.currentTarget.src = resolveImage();
                }}
              />
              {discount > 0 && (
                <span className="absolute top-6 left-6 px-3 py-1.5 rounded-full bg-[#3B2926] text-[#FAF7F2] text-[10px] font-bold uppercase tracking-widest shadow-sm">
                  {discount}% Savings
                </span>
              )}
              {/* Wishlist quick toggle button */}
              <button
                type="button"
                onClick={handleToggleWishlist}
                aria-label="Save to Wishlist"
                className={`absolute top-6 right-6 w-10 h-10 rounded-full border border-[#EDE3D8] flex items-center justify-center shadow-xs transition-colors ${
                  isWishlisted
                    ? "bg-rose-50 text-rose-600 border-rose-200"
                    : "bg-white text-[#242120]/60 hover:text-[#3B2926] hover:bg-[#FAF7F2]"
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
                    className={`shrink-0 w-20 h-20 rounded-2xl border p-2 bg-white transition cursor-pointer overflow-hidden ${
                      selectedImage === index
                        ? "border-[#3B2926] ring-1 ring-[#3B2926]"
                        : "border-[#EDE3D8] opacity-70 hover:opacity-100"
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
          <article className="lg:col-span-6 xl:col-span-5 bg-white border border-[#EDE3D8] rounded-3xl p-8 sm:p-10 shadow-xs">
            {/* Formulator / Brand */}
            <span className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#D9A6A0]">
              {product.brand || "Lumina Atelier"}
            </span>

            {/* Product Title */}
            <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#3B2926] leading-tight">
              {product.name}
            </h1>

            {/* Category tag & ratings */}
            <div className="mt-4 flex items-center justify-between gap-4 pb-5 border-b border-[#EDE3D8]">
              <span className="text-xs uppercase tracking-wider text-[#242120]/60">
                Category: <strong className="text-[#3B2926]">{product.category || "Cosmetics"}</strong>
              </span>

              <div className="flex items-center gap-1.5 text-xs text-[#242120]/70">
                <span className="flex items-center gap-1 text-amber-500 font-bold">
                  ★ {Number(product.rating || 4.8).toFixed(1)}
                </span>
                <span className="text-[#EDE3D8]">•</span>
                <span>Verified Reviews</span>
              </div>
            </div>

            {/* Price & Stock */}
            <div className="my-6">
              <div className="flex items-baseline gap-3">
                <span className="font-serif text-3xl font-semibold text-[#3B2926]">
                  ₹{Number(product.price || 0).toLocaleString("en-IN")}
                </span>
                {product.originalPrice > product.price && (
                  <del className="text-base text-[#242120]/40 line-through">
                    ₹{Number(product.originalPrice).toLocaleString("en-IN")}
                  </del>
                )}
                {discount > 0 && (
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100">
                    Save {discount}%
                  </span>
                )}
              </div>

              {/* In-Stock Indicator */}
              <div className="mt-3 flex items-center gap-2 text-xs font-medium">
                <span className={`w-2 h-2 rounded-full ${isAvailable ? "bg-emerald-500 animate-pulse" : "bg-rose-500"}`} />
                <span className={isAvailable ? "text-emerald-800" : "text-rose-800"}>
                  {isAvailable
                    ? `Complimentary delivery available • ${product.stock} units ready to ship`
                    : "Temporarily allocated • Backorder open"}
                </span>
              </div>
            </div>

            {/* Description */}
            <div className="mb-8">
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#3B2926] mb-2">
                Formulation Story & Ritual
              </h3>
              <p className="text-xs text-[#242120]/80 leading-relaxed font-light whitespace-pre-line">
                {product.description ||
                  "A meticulously balanced cosmetic formulation crafted with clean, bio-compatible botanicals and clinical actives to enhance your natural radiance."}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              <button
                type="button"
                disabled={!isAvailable || isAdding}
                onClick={handleAddToCart}
                className="w-full h-12 rounded-full bg-[#3B2926] text-[#FAF7F2] text-xs font-bold uppercase tracking-[0.2em] shadow-md hover:bg-[#242120] hover:shadow-lg disabled:opacity-40 transition-all active:scale-[0.99] flex items-center justify-center gap-2"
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
                className="w-full h-12 rounded-full border border-[#EDE3D8] bg-[#FAF7F2] text-[#3B2926] text-xs font-bold uppercase tracking-[0.2em] hover:bg-[#EDE3D8]/50 transition-all disabled:opacity-40"
              >
                Immediate Checkout
              </button>
            </div>

            {/* Luxury Assurances */}
            <div className="mt-8 pt-6 border-t border-[#EDE3D8] space-y-2.5 text-[11px] text-[#242120]/70">
              <div className="flex items-center gap-2.5">
                <span className="text-[#D9A6A0]">✦</span>
                <span>Complimentary gift box & 2 luxury samples on orders above ₹999</span>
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
      </div>
    </main>
  );
}
