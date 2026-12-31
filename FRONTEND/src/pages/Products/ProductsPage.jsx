import { useState, useEffect, useCallback, useRef } from "react";
import { useLocation, Link, useNavigate } from "react-router-dom";
import { FiX } from "react-icons/fi";

import Pagination from "../../components/common/Pagination/Pagination";
import ProductGridSkeleton from "../../components/common/Skeleton/ProductGridSkeleton";
import LuxuryProductCard from "../../components/common/LuxuryProductCard/LuxuryProductCard.jsx";
import { useAuth } from "../../context/useAuth.js";
import { getProducts } from "../../services/productService";

const LIMIT = 12;

// Map UI sort values → backend sort param
const SORT_MAP = {
  recommended: "newest",
  "price-low": "price_asc",
  "price-high": "price_desc",
  rating: "rating",
};

export default function ProductsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  // ── filters / sort ──────────────────────────────────────────────
  const [searchQuery, setSearchQuery] = useState("");
  const [category, setCategory] = useState("");
  const [brand, setBrand] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState(3500);
  const [availability, setAvailability] = useState("");
  const [sortBy, setSortBy] = useState("recommended");

  // ── pagination ──────────────────────────────────────────────────
  const [currentPage, setCurrentPage] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // ── data ────────────────────────────────────────────────────────
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // debounce timer ref
  const debounceRef = useRef(null);
  const requestIdRef = useRef(0);

  // ── read search param from URL ────────────────────────────────
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const s = params.get("search") || "";
    setCategory(params.get("category") || "");
    setBrand(params.get("brand") || "");
    setMinPrice(params.get("minPrice") || "");
    setMaxPrice(Number(params.get("maxPrice")) || 3500);
    setAvailability(params.get("availability") || "");
    const sortParam = params.get("sort");
    const sortEntry = Object.entries(SORT_MAP).find(
      ([, value]) => value === sortParam,
    );
    setSortBy(sortEntry?.[0] || "recommended");
    setSearchQuery(s);
    setCurrentPage(Math.max(Number(params.get("page")) || 1, 1));
  }, [location.search]);

  // ── fetch products from backend ───────────────────────────────
  const fetchProducts = useCallback(
    async (page = 1) => {
      const requestId = ++requestIdRef.current;
      setLoading(true);
      setError("");
      try {
        const params = {
          page,
          limit: LIMIT,
          search: searchQuery.trim(),
          category: category.trim(),
          brand: brand.trim(),
          minPrice,
          maxPrice: maxPrice < 3500 ? maxPrice : "",
          availability,
          sort: SORT_MAP[sortBy],
        };
        const sort = SORT_MAP[sortBy];
        if (!sort) delete params.sort;

        const urlParams = new URLSearchParams();
        Object.entries(params).forEach(([key, value]) => {
          if (
            value !== undefined &&
            value !== "" &&
            !(key === "page" && value === 1)
          ) {
            urlParams.set(key, value);
          }
        });
        navigate(
          `/products${urlParams.toString() ? `?${urlParams.toString()}` : ""}`,
          { replace: true },
        );

        const response = await getProducts(params);
        if (requestId !== requestIdRef.current) return;
        setProducts(response?.data || []);
        const pagination = response?.pagination || {};
        setTotalProducts(pagination.totalItems || 0);
        setTotalPages(pagination.totalPages || 1);
      } catch (err) {
        if (requestId !== requestIdRef.current) return;
        setError(err.message || "Failed to load products.");
      } finally {
        if (requestId === requestIdRef.current) setLoading(false);
      }
    },
    [
      searchQuery,
      category,
      brand,
      minPrice,
      maxPrice,
      availability,
      sortBy,
      navigate,
    ],
  );

  // ── debounced fetch when filters change ──────────────────────
  useEffect(() => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      fetchProducts(1);
      setCurrentPage(1);
    }, 350);
    return () => clearTimeout(debounceRef.current);
  }, [fetchProducts]);

  // ── pagination click ──────────────────────────────────────────
  const handlePageChange = (page) => {
    setCurrentPage(page);
    fetchProducts(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const clearAllFilters = () => {
    setCategory("");
    setBrand("");
    setSearchQuery("");
    setMinPrice("");
    setMaxPrice(3500);
    setAvailability("");
    setCurrentPage(1);
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#242120] pt-28 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-[#242120]/60 mb-6 uppercase tracking-wider">
          <Link to="/" className="hover:text-[#3B2926] transition">Home</Link>
          <span>/</span>
          <Link to="/products" className="hover:text-[#3B2926] transition">Boutique</Link>
          <span>/</span>
          <span className="font-bold text-[#3B2926]">
            {category ? category : "All Formulations"}
          </span>
        </nav>

        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#EDE3D8] mb-8">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#D9A6A0]">
              The Lumina Collection
            </span>
            <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#3B2926]">
              {searchQuery ? `Results for "${searchQuery}"` : "Artisanal Formulations"}
            </h1>
            <p className="mt-1.5 text-xs text-[#242120]/70 max-w-xl">
              Clean ingredients, clinically proven skincare rituals, and bespoke luxury cosmetics crafted for timeless radiance.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-[#242120]/60 uppercase tracking-widest font-medium">
              {loading ? "Searching..." : `${totalProducts} Formulations`}
            </span>
            {user?.role === "admin" && (
              <Link
                to="/admin/products"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#3B2926] text-[#FAF7F2] text-[11px] font-bold uppercase tracking-wider hover:bg-[#242120] transition shadow-sm"
              >
                <span>Admin Suite</span>
              </Link>
            )}
          </div>
        </div>

        {/* Active Search & Filter Chips */}
        {(searchQuery || category || brand || availability) && (
          <div className="flex flex-wrap items-center gap-2 mb-6">
            <span className="text-xs font-bold uppercase tracking-wider text-[#3B2926]/70">
              Active Filters:
            </span>
            {searchQuery && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#EDE3D8] text-xs text-[#3B2926] font-medium shadow-2xs">
                Keyword: &ldquo;{searchQuery}&rdquo;
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="hover:text-rose-600 transition flex items-center"
                  aria-label="Clear search"
                >
                  <FiX className="text-xs" />
                </button>
              </span>
            )}
            {category && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#EDE3D8] text-xs text-[#3B2926] font-medium shadow-2xs">
                Category: {category}
                <button
                  type="button"
                  onClick={() => setCategory("")}
                  className="hover:text-rose-600 transition flex items-center"
                  aria-label="Clear category"
                >
                  <FiX className="text-xs" />
                </button>
              </span>
            )}
            {brand && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#EDE3D8] text-xs text-[#3B2926] font-medium shadow-2xs">
                Brand: {brand}
                <button
                  type="button"
                  onClick={() => setBrand("")}
                  className="hover:text-rose-600 transition flex items-center"
                  aria-label="Clear brand"
                >
                  <FiX className="text-xs" />
                </button>
              </span>
            )}
            <button
              type="button"
              onClick={clearAllFilters}
              className="text-xs text-[#D9A6A0] hover:text-[#3B2926] underline font-bold uppercase tracking-wider ml-2 transition"
            >
              Reset All
            </button>
          </div>
        )}

        {/* Catalog Main Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* ── Left Sidebar Filters ────────────────────────────── */}
          <aside className="lg:col-span-3 bg-white border border-[#EDE3D8] rounded-2xl p-6 shadow-xs sticky top-28">
            <div className="flex items-center justify-between pb-4 border-b border-[#EDE3D8] mb-5">
              <h3 className="font-serif text-base font-semibold tracking-wide text-[#3B2926]">
                Filters
              </h3>
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-[11px] font-bold uppercase tracking-wider text-[#D9A6A0] hover:text-[#3B2926] transition"
              >
                Clear All
              </button>
            </div>

            {/* Keyword Search */}
            <div className="mb-5 pb-5 border-b border-[#EDE3D8]/70">
              <label
                htmlFor="catalog-search"
                className="block text-[11px] font-bold uppercase tracking-wider text-[#3B2926] mb-2"
              >
                Search Formula
              </label>
              <input
                id="catalog-search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Lipstick, Serum, Cream..."
                className="h-10 w-full rounded-xl border border-[#EDE3D8] bg-[#FAF7F2] px-3.5 text-xs text-[#242120] placeholder-[#242120]/40 outline-none focus:border-[#3B2926] focus:bg-white transition"
              />
            </div>

            {/* Category Filter */}
            <div className="mb-5 pb-5 border-b border-[#EDE3D8]/70">
              <label
                htmlFor="catalog-category"
                className="block text-[11px] font-bold uppercase tracking-wider text-[#3B2926] mb-2"
              >
                Category
              </label>
              <input
                id="catalog-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Skincare, Makeup, Perfume..."
                className="h-10 w-full rounded-xl border border-[#EDE3D8] bg-[#FAF7F2] px-3.5 text-xs text-[#242120] placeholder-[#242120]/40 outline-none focus:border-[#3B2926] focus:bg-white transition"
              />
            </div>

            {/* Brand Filter */}
            <div className="mb-5 pb-5 border-b border-[#EDE3D8]/70">
              <label
                htmlFor="catalog-brand"
                className="block text-[11px] font-bold uppercase tracking-wider text-[#3B2926] mb-2"
              >
                Brand / Formulator
              </label>
              <input
                id="catalog-brand"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="Lumina, Dior, Charlotte..."
                className="h-10 w-full rounded-xl border border-[#EDE3D8] bg-[#FAF7F2] px-3.5 text-xs text-[#242120] placeholder-[#242120]/40 outline-none focus:border-[#3B2926] focus:bg-white transition"
              />
            </div>

            {/* Price Range */}
            <div className="mb-5 pb-5 border-b border-[#EDE3D8]/70">
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="catalog-max-price"
                  className="block text-[11px] font-bold uppercase tracking-wider text-[#3B2926]"
                >
                  Max Price
                </label>
                <span className="text-xs font-bold text-[#3B2926]">
                  ₹{maxPrice.toLocaleString("en-IN")}
                </span>
              </div>
              <input
                id="catalog-max-price"
                type="range"
                min="0"
                max="3500"
                step="50"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full h-1.5 bg-[#EDE3D8] rounded-lg appearance-none cursor-pointer accent-[#3B2926]"
              />
              <div className="flex justify-between text-[10px] text-[#242120]/50 mt-1">
                <span>₹0</span>
                <span>₹3,500</span>
              </div>
            </div>

            {/* Availability */}
            <div>
              <label
                htmlFor="catalog-availability"
                className="block text-[11px] font-bold uppercase tracking-wider text-[#3B2926] mb-2"
              >
                Stock Availability
              </label>
              <select
                id="catalog-availability"
                value={availability}
                onChange={(e) => setAvailability(e.target.value)}
                className="h-10 w-full rounded-xl border border-[#EDE3D8] bg-[#FAF7F2] px-3 text-xs text-[#242120] outline-none focus:border-[#3B2926] focus:bg-white transition cursor-pointer"
              >
                <option value="">All Formulations</option>
                <option value="in_stock">In Stock Only</option>
                <option value="out_of_stock">Out of Stock</option>
              </select>
            </div>
          </aside>

          {/* ── Main Product Stream ─────────────────────────────── */}
          <main className="lg:col-span-9">
            {/* Top Sort Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-[#EDE3D8] rounded-2xl px-5 py-3.5 mb-6 shadow-2xs">
              <span className="text-xs text-[#242120]/70 font-medium">
                Displaying {products.length} of {totalProducts} curated products
              </span>

              <div className="flex items-center gap-3">
                <label
                  htmlFor="catalog-sort"
                  className="text-[11px] font-bold uppercase tracking-wider text-[#3B2926] shrink-0"
                >
                  Sort By:
                </label>
                <select
                  id="catalog-sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="h-9 rounded-xl border border-[#EDE3D8] bg-[#FAF7F2] px-3 text-xs text-[#242120] font-medium outline-none focus:border-[#3B2926] transition cursor-pointer"
                >
                  <option value="recommended">Featured & Recommended</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="rating">Customer Rating</option>
                </select>
              </div>
            </div>

            {/* Product Grid */}
            {loading ? (
              <ProductGridSkeleton count={8} />
            ) : error ? (
              <div className="bg-white border border-[#EDE3D8] rounded-2xl p-12 text-center my-6">
                <p className="text-sm text-rose-700 font-medium mb-4">{error}</p>
                <button
                  type="button"
                  onClick={() => fetchProducts(currentPage)}
                  className="px-6 py-2.5 rounded-full bg-[#3B2926] text-[#FAF7F2] text-xs font-bold uppercase tracking-widest hover:bg-[#242120] transition"
                >
                  Retry Retrieval
                </button>
              </div>
            ) : products.length === 0 ? (
              <div className="bg-white border border-[#EDE3D8] rounded-2xl p-16 text-center my-6">
                <div className="w-14 h-14 rounded-full bg-[#FAF7F2] border border-[#EDE3D8] mx-auto flex items-center justify-center text-[#D9A6A0] mb-4">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <h3 className="font-serif text-xl font-semibold text-[#3B2926] mb-1">
                  No Formulations Found
                </h3>
                <p className="text-xs text-[#242120]/70 max-w-sm mx-auto mb-6">
                  We could not find any products matching your specific filters. Try clearing your search or adjusting your price limits.
                </p>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="px-6 py-2.5 rounded-full bg-[#3B2926] text-[#FAF7F2] text-xs font-bold uppercase tracking-widest hover:bg-[#242120] transition shadow-sm"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 mb-10">
                {products.map((product) => (
                  <LuxuryProductCard
                    key={product._id || product.id}
                    product={product}
                  />
                ))}
              </div>
            )}

            {/* Pagination */}
            {!loading && totalPages > 1 && (
              <div className="flex justify-center pt-6">
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={handlePageChange}
                />
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
