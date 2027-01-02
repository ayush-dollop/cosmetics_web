import { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { useAuth } from "../../../context/useAuth.js";
import { getCart } from "../../../services/cartService.js";
import { getProducts } from "../../../services/productService.js";
import { resolveImage, FALLBACK_IMAGE } from "../../../utils/resolveImage.js";
import { getAssetUrl } from "../../../services/api.js";
import ThemeToggle from "../../common/ThemeToggle/ThemeToggle.jsx";
import LuxuryMegaMenu from "./dropdowns/LuxuryMegaMenu.jsx";
import ProfileDropdown from "./dropdowns/ProfileDropdown.jsx";
import AnnouncementBar from "../../../pages/Home/components/AnnouncementBar/AnnouncementBar.jsx";

export default function Navbar() {
  const [search, setSearch] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showCategoriesMenu, setShowCategoriesMenu] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [products, setProducts] = useState([]);
  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const searchRef = useRef(null);
  const profileRef = useRef(null);
  const megaMenuRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated } = useAuth();

  const avatarUrl =
    isAuthenticated && user?.avatar ? getAssetUrl(user.avatar) : "";

  useEffect(() => {
    setAvatarFailed(false);
  }, [user?.avatar]);

  // Scroll detection for sticky shadow
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Filter products for live search suggestions
  const filteredProducts = useMemo(() => {
    const trimmed = search.trim();
    if (!trimmed) return [];
    const val = trimmed.toLowerCase();
    return products
      .filter((p) => {
        const title = (p.name || p.title || "").toLowerCase();
        const cat = (p.category || "").toLowerCase();
        const br = (p.brand || "").toLowerCase();
        return title.includes(val) || cat.includes(val) || br.includes(val);
      })
      .slice(0, 6);
  }, [products, search]);

  // Sync Cart Counter
  useEffect(() => {
    let active = true;
    const syncCart = async () => {
      try {
        const cart = await getCart();
        const count = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
        if (active) setCartCount(count);
      } catch {
        if (active) setCartCount(0);
      }
    };

    syncCart();
    window.addEventListener("storage", syncCart);
    window.addEventListener("focus", syncCart);
    window.addEventListener("cart-updated", syncCart);

    return () => {
      active = false;
      window.removeEventListener("storage", syncCart);
      window.removeEventListener("focus", syncCart);
      window.removeEventListener("cart-updated", syncCart);
    };
  }, [isAuthenticated]);

  // Sync Wishlist Counter
  useEffect(() => {
    const syncWishlist = () => {
      try {
        const list = JSON.parse(localStorage.getItem("wishlist")) || [];
        setWishlistCount(list.length);
      } catch {
        setWishlistCount(0);
      }
    };

    syncWishlist();
    window.addEventListener("storage", syncWishlist);
    window.addEventListener("wishlist-updated", syncWishlist);

    return () => {
      window.removeEventListener("storage", syncWishlist);
      window.removeEventListener("wishlist-updated", syncWishlist);
    };
  }, []);

  // Fetch product catalog for search
  useEffect(() => {
    let active = true;
    getProducts({ limit: 50 })
      .then((res) => {
        const list = res?.data || res?.products || [];
        if (active && Array.isArray(list)) setProducts(list);
      })
      .catch(() => {
        if (active) setProducts([]);
      });
    return () => {
      active = false;
    };
  }, []);

  // Click outside to dismiss menus
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setShowProfile(false);
      }
      if (megaMenuRef.current && !megaMenuRef.current.contains(e.target)) {
        setShowCategoriesMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const query = search.trim();
    if (query) {
      navigate(`/products?search=${encodeURIComponent(query)}`);
      setShowSuggestions(false);
    }
  };

  const handleSuggestionClick = (p) => {
    navigate(`/products/${p._id || p.id}`);
    setShowSuggestions(false);
    setSearch("");
  };

  return (
    <>
      {/* Top Announcement Bar */}
      <AnnouncementBar />

      <header className="sticky top-0 z-40 w-full font-sans transition-all duration-300">
        {/* Main Luxury Navigation Bar */}
        <nav
          className={`w-full border-b transition-all duration-300 ${
            isScrolled
              ? "border-[#EDE3D8] dark:border-[#362B27] bg-white/95 dark:bg-[#1B1513]/95 shadow-md backdrop-blur-md"
              : "border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2]/95 dark:bg-[#120E0D]/95 backdrop-blur-sm"
          }`}
        >
          <div className="mx-auto flex h-16 sm:h-[72px] lg:h-20 max-w-[1440px] items-center justify-between gap-2 px-3 sm:px-5 lg:px-8 xl:px-12">
            {/* Left: Mobile Toggle & Brand Logo */}
            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open Navigation Menu"
                className="lg:hidden p-1.5 text-[#3B2926] dark:text-[#FAF7F2] hover:text-[#D9A6A0] transition bg-transparent border-none cursor-pointer"
              >
                <svg className="h-5 w-5 sm:h-6 sm:w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>

              {/* Brand Logo */}
              <Link to="/" className="flex flex-col items-start leading-none group shrink-0">
                <span className="font-serif text-xl font-bold tracking-[0.2em] text-[#3B2926] dark:text-[#FAF7F2] transition-colors group-hover:text-[#D9A6A0] sm:text-2xl xl:text-3xl sm:tracking-[0.22em] xl:tracking-[0.24em]">
                  LUMINA
                </span>
                <span className="text-[8px] sm:text-[9px] font-bold uppercase tracking-[0.3em] text-[#D9A6A0]">
                  Beauté
                </span>
              </Link>
            </div>

            {/* Center: Desktop Navigation Links */}
            <div className="hidden lg:flex items-center gap-3.5 xl:gap-6">
              <Link
                to="/"
                className={`whitespace-nowrap text-[11px] xl:text-xs font-bold uppercase tracking-[0.12em] xl:tracking-[0.16em] transition-colors ${
                  location.pathname === "/"
                    ? "text-[#D9A6A0] underline underline-offset-8 decoration-2"
                    : "text-[#3B2926] dark:text-[#EDE3D8] hover:text-[#D9A6A0]"
                }`}
              >
                Home
              </Link>

              <Link
                to="/products"
                className={`whitespace-nowrap text-[11px] xl:text-xs font-bold uppercase tracking-[0.12em] xl:tracking-[0.16em] transition-colors ${
                  location.pathname === "/products" && !location.search
                    ? "text-[#D9A6A0] underline underline-offset-8 decoration-2"
                    : "text-[#3B2926] dark:text-[#EDE3D8] hover:text-[#D9A6A0]"
                }`}
              >
                Shop
              </Link>

              {/* Categories Dropdown Mega Menu Trigger */}
              <div
                ref={megaMenuRef}
                className="relative"
                onMouseEnter={() => setShowCategoriesMenu(true)}
                onMouseLeave={() => setShowCategoriesMenu(false)}
              >
                <button
                  type="button"
                  onClick={() => setShowCategoriesMenu((prev) => !prev)}
                  className="flex items-center gap-1 whitespace-nowrap text-[11px] xl:text-xs font-bold uppercase tracking-[0.12em] xl:tracking-[0.16em] text-[#3B2926] dark:text-[#EDE3D8] hover:text-[#D9A6A0] transition-colors py-2 bg-transparent border-none cursor-pointer"
                >
                  <span>Categories</span>
                  <svg
                    className={`h-3 w-3 transition-transform duration-200 ${
                      showCategoriesMenu ? "rotate-180" : ""
                    }`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2.5"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {showCategoriesMenu && (
                  <LuxuryMegaMenu onClose={() => setShowCategoriesMenu(false)} />
                )}
              </div>

              <Link
                to="/services"
                className={`whitespace-nowrap text-[11px] xl:text-xs font-bold uppercase tracking-[0.12em] xl:tracking-[0.16em] transition-colors ${
                  location.pathname === "/services"
                    ? "text-[#D9A6A0] underline underline-offset-8 decoration-2"
                    : "text-[#3B2926] dark:text-[#EDE3D8] hover:text-[#D9A6A0]"
                }`}
              >
                Services
              </Link>

              <Link
                to="/artists"
                className={`whitespace-nowrap text-[11px] xl:text-xs font-bold uppercase tracking-[0.12em] xl:tracking-[0.16em] transition-colors ${
                  location.pathname === "/artists"
                    ? "text-[#D9A6A0] underline underline-offset-8 decoration-2"
                    : "text-[#3B2926] dark:text-[#EDE3D8] hover:text-[#D9A6A0]"
                }`}
              >
                Artists
              </Link>

              <Link
                to="/journal"
                className={`whitespace-nowrap text-[11px] xl:text-xs font-bold uppercase tracking-[0.12em] xl:tracking-[0.16em] transition-colors ${
                  location.pathname === "/journal"
                    ? "text-[#D9A6A0] underline underline-offset-8 decoration-2"
                    : "text-[#3B2926] dark:text-[#EDE3D8] hover:text-[#D9A6A0]"
                }`}
              >
                Journal
              </Link>

              <Link
                to="/#brand-story"
                className="whitespace-nowrap text-[11px] xl:text-xs font-bold uppercase tracking-[0.12em] xl:tracking-[0.16em] text-[#3B2926] dark:text-[#EDE3D8] hover:text-[#D9A6A0] transition-colors"
              >
                About
              </Link>
            </div>

            {/* Right: Search & Actions */}
            <div className="flex shrink-0 items-center gap-2 sm:gap-3.5">
              {/* Live Search Bar */}
              <div ref={searchRef} className="relative hidden md:block">
                <form onSubmit={handleSearchSubmit} className="relative flex items-center">
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setShowSuggestions(true);
                    }}
                    onFocus={() => setShowSuggestions(true)}
                    placeholder="Search lipstick, blush, serums..."
                    className="h-9 lg:h-10 w-44 md:w-52 lg:w-40 xl:w-52 rounded-full border border-[#3B2926]/15 dark:border-[#362B27] bg-white dark:bg-[#1E1715] pl-9 pr-4 text-xs text-[#242120] dark:text-[#FAF7F2] placeholder-[#242120]/45 dark:placeholder-[#D6CCC2]/50 outline-none transition-all duration-300 focus:w-60 lg:focus:w-52 xl:focus:w-64 focus:border-[#3B2926] dark:focus:border-[#D9A6A0] focus:ring-1 focus:ring-[#3B2926]/20"
                  />
                <svg
                  className="absolute left-3 h-4 w-4 text-[#242120]/50 dark:text-[#D6CCC2]/60"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </form>

              {/* Suggestions Dropdown */}
              {showSuggestions && filteredProducts.length > 0 && (
                <div className="absolute left-0 top-full mt-2 w-72 rounded-2xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] p-3 shadow-xl z-50">
                  <span className="block px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#D9A6A0]">
                    Suggested Products
                  </span>
                  <div className="mt-1 divide-y divide-[#EDE3D8] dark:divide-[#362B27]">
                    {filteredProducts.map((p) => (
                      <button
                        key={p._id || p.id}
                        type="button"
                        onClick={() => handleSuggestionClick(p)}
                        className="flex w-full items-center gap-3 p-2 text-left bg-transparent hover:bg-[#FAF7F2] dark:hover:bg-[#2B221F] rounded-xl transition border-none cursor-pointer"
                      >
                        <img
                          src={resolveImage(p.image)}
                          alt={p.name}
                          onError={(e) => {
                            e.target.src = FALLBACK_IMAGE;
                          }}
                          className="h-9 w-9 rounded-md object-contain bg-[#FAF7F2] dark:bg-[#120E0D]"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold text-[#3B2926] dark:text-[#FAF7F2]">{p.name}</p>
                          <span className="text-[11px] text-[#242120]/60 dark:text-[#D6CCC2]">₹{Number(p.price || 0).toLocaleString("en-IN")}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Theme Toggle (Light / Night Mode) */}
            <ThemeToggle compact />

            {/* Profile Dropdown */}
            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() => setShowProfile((prev) => !prev)}
                aria-label="User Account"
                className="flex items-center justify-center text-[#3B2926] dark:text-[#FAF7F2] hover:text-[#D9A6A0] transition p-0.5 bg-transparent border-none cursor-pointer"
              >
                {avatarUrl && !avatarFailed ? (
                  <img
                    src={avatarUrl}
                    alt={user?.name ? `${user.name} profile` : "User profile"}
                    onError={() => setAvatarFailed(true)}
                    className="h-7 w-7 rounded-full object-cover border border-[#D9A6A0]/80 shadow-2xs transition hover:scale-105"
                  />
                ) : (
                  <svg className="h-5 w-5 m-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                )}
              </button>

              {showProfile && (
                <div className="absolute right-0 top-full mt-2 z-50">
                  <ProfileDropdown onClose={() => setShowProfile(false)} />
                </div>
              )}
            </div>

            {/* Wishlist Link & Counter */}
            <Link
              to="/wishlist"
              aria-label="View Wishlist"
              className="relative p-1 text-[#3B2926] dark:text-[#FAF7F2] hover:text-[#D9A6A0] transition"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"
                />
              </svg>
              {wishlistCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#D9A6A0] text-[9px] font-black text-[#3B2926]">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Shopping Bag & Counter */}
            <Link
              to="/cart"
              aria-label="View Shopping Bag"
              className="relative p-1 text-[#3B2926] dark:text-[#FAF7F2] hover:text-[#D9A6A0] transition"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              {cartCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#3B2926] dark:bg-[#D9A6A0] text-[9px] font-black text-[#FAF7F2] dark:text-[#120E0D]">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </nav>

      {/* Secondary Category Navigation Strip */}
      <div className="border-t border-[#EDE3D8]/70 dark:border-[#362B27]/70 bg-[#FAF7F2]/95 dark:bg-[#161110]/95 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center lg:justify-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar py-2">
            {[
              { label: "All Products", to: "/products", cat: "" },
              { label: "Skincare", to: "/products?category=Skincare", cat: "Skincare" },
              { label: "Makeup", to: "/products?category=Makeup", cat: "Makeup" },
              { label: "Serums", to: "/products?category=Serum", cat: "Serum" },
              { label: "Sunscreen", to: "/products?category=Sunscreen", cat: "Sunscreen" },
              { label: "Face Wash", to: "/products?category=Face+Wash", cat: "Face Wash" },
              { label: "Lipstick", to: "/products?category=Lipstick", cat: "Lipstick" },
              { label: "Lip Care", to: "/products?category=Lip+Care", cat: "Lip Care" },
              { label: "Blush", to: "/products?category=Blush", cat: "Blush" },
              { label: "Fragrance", to: "/products?category=Fragrance", cat: "Fragrance" },
              { label: "Book Studio", to: "/book", cat: "__book__" },
            ].map((item) => {
              const activeCat = new URLSearchParams(location.search).get("category") || "";
              const isActive =
                item.cat === "__book__"
                  ? location.pathname === "/book"
                  : location.pathname === "/products" &&
                    activeCat.toLowerCase() === item.cat.toLowerCase();

              return (
                <Link
                  key={item.label}
                  to={item.to}
                  className={`shrink-0 rounded-full px-3 py-1 text-[10px] sm:text-[11px] font-semibold tracking-wide transition-all whitespace-nowrap ${
                    isActive
                      ? "bg-[#3B2926] dark:bg-[#D9A6A0] text-[#FAF7F2] dark:text-[#120E0D] shadow-2xs"
                      : "text-[#3B2926]/80 dark:text-[#EDE3D8]/80 hover:bg-[#EDE3D8]/60 dark:hover:bg-[#2B221F] hover:text-[#3B2926] dark:hover:text-[#D9A6A0]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />

          <div className="relative ml-auto flex h-full w-full max-w-xs flex-col bg-[#FAF7F2] dark:bg-[#120E0D] text-[#3B2926] dark:text-[#FAF7F2] p-6 shadow-2xl overflow-y-auto animate-[slideInRight_0.25s_ease-out]">
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-[#EDE3D8] dark:border-[#362B27] pb-4">
              <span className="font-serif text-xl font-bold tracking-[0.2em] text-[#3B2926] dark:text-[#FAF7F2]">
                LUMINA
              </span>
              <div className="flex items-center gap-2">
                <ThemeToggle compact />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close Navigation Menu"
                  className="p-1 text-[#3B2926] dark:text-[#FAF7F2] hover:text-[#D9A6A0] bg-transparent border-none cursor-pointer"
                >
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Mobile Search Form */}
            <form
              onSubmit={(e) => {
                handleSearchSubmit(e);
                setMobileMenuOpen(false);
              }}
              className="mt-4 relative"
            >
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products..."
                className="h-10 w-full rounded-full border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] pl-9 pr-4 text-xs text-[#242120] dark:text-[#FAF7F2] placeholder-[#242120]/45 dark:placeholder-[#D6CCC2]/50 outline-none focus:border-[#D9A6A0]"
              />
              <svg
                className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#242120]/50 dark:text-[#D6CCC2]/60"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </form>

            {/* Mobile Links */}
            <div className="mt-6 flex flex-col space-y-4">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2] hover:text-[#D9A6A0]"
              >
                Home
              </Link>
              <Link
                to="/products"
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2] hover:text-[#D9A6A0]"
              >
                Shop All
              </Link>
              <Link
                to="/services"
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2] hover:text-[#D9A6A0]"
              >
                Makeup Services
              </Link>
              <Link
                to="/artists"
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2] hover:text-[#D9A6A0]"
              >
                Our Artists
              </Link>
              <Link
                to="/book"
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-bold uppercase tracking-wider text-[#D9A6A0] hover:opacity-80"
              >
                Book Appointment
              </Link>
              <Link
                to="/journal"
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2] hover:text-[#D9A6A0]"
              >
                Beauty Journal
              </Link>
              <Link
                to="/products?category=Makeup"
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2] hover:text-[#D9A6A0]"
              >
                Makeup & Blush
              </Link>
              <Link
                to="/products?category=Serum"
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2] hover:text-[#D9A6A0]"
              >
                Clinical Skincare
              </Link>
              <Link
                to="/products?category=Perfume"
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2] hover:text-[#D9A6A0]"
              >
                Haute Fragrances
              </Link>
              <Link
                to="/products?sort=rating"
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2] hover:text-[#D9A6A0]"
              >
                Best Sellers
              </Link>
              <Link
                to="/products?sort=newest"
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2] hover:text-[#D9A6A0]"
              >
                New Arrivals
              </Link>
              <Link
                to="/#brand-story"
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2] hover:text-[#D9A6A0]"
              >
                Our Story
              </Link>
            </div>

            {/* Drawer Bottom Actions */}
            <div className="mt-auto border-t border-[#EDE3D8] dark:border-[#362B27] pt-6 flex flex-col space-y-3">
              <Link
                to="/cart"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between rounded-xl bg-white dark:bg-[#1E1715] p-3 text-xs font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2] border border-[#EDE3D8] dark:border-[#362B27]"
              >
                <span>Shopping Bag</span>
                <span className="rounded-full bg-[#3B2926] dark:bg-[#D9A6A0] px-2 py-0.5 text-white dark:text-[#120E0D]">
                  {cartCount}
                </span>
              </Link>

              <Link
                to="/wishlist"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between rounded-xl bg-white dark:bg-[#1E1715] p-3 text-xs font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2] border border-[#EDE3D8] dark:border-[#362B27]"
              >
                <span>Wishlist</span>
                <span className="rounded-full bg-[#D9A6A0] px-2 py-0.5 text-[#3B2926]">
                  {wishlistCount}
                </span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
