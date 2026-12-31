import { Link } from "react-router-dom";
import { FiAward, FiPackage, FiFeather, FiShield } from "react-icons/fi";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-[#EDE3D8] bg-[#FAF7F2] text-[#242120] font-sans">
      {/* Trust Badges Strip */}
      <div className="border-b border-[#EDE3D8] py-8">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12">
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-4 lg:gap-8">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EDE3D8] text-[#3B2926]">
                <FiAward className="text-lg" />
              </span>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#3B2926]">100% Authentic</h4>
                <p className="text-[11px] text-[#242120]/70">Directly sourced luxury brands</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EDE3D8] text-[#3B2926]">
                <FiPackage className="text-lg" />
              </span>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#3B2926]">Complimentary Shipping</h4>
                <p className="text-[11px] text-[#242120]/70">On all orders above ₹1,499</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EDE3D8] text-[#3B2926]">
                <FiFeather className="text-lg" />
              </span>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#3B2926]">Clean & Cruelty-Free</h4>
                <p className="text-[11px] text-[#242120]/70">Dermatologist approved formulas</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EDE3D8] text-[#3B2926]">
                <FiShield className="text-lg" />
              </span>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#3B2926]">Secure Checkout</h4>
                <p className="text-[11px] text-[#242120]/70">256-bit encrypted transactions</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="py-16 lg:py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12">
          <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
            {/* Brand Intro Column */}
            <div className="lg:col-span-4">
              <Link to="/" className="inline-block">
                <span className="font-serif text-2xl font-bold tracking-[0.2em] text-[#3B2926]">
                  LUMINA
                </span>
                <span className="block text-[9px] font-bold uppercase tracking-[0.3em] text-[#D9A6A0]">
                  Haute Parfumerie & Beauté
                </span>
              </Link>
              <p className="mt-4 max-w-sm text-xs leading-relaxed text-[#242120]/75 sm:text-sm">
                Elevating everyday rituals with Parisian elegance, botanical efficacy, and inclusive formulations crafted to celebrate authentic radiance.
              </p>

              {/* Social Channels */}
              <div className="mt-6 flex items-center gap-3">
                {["Instagram", "Pinterest", "YouTube", "TikTok"].map((social) => (
                  <a
                    key={social}
                    href={`#${social.toLowerCase()}`}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-[#3B2926]/20 text-xs font-bold text-[#3B2926] transition hover:border-[#3B2926] hover:bg-[#3B2926] hover:text-[#FAF7F2]"
                    aria-label={`Follow us on ${social}`}
                  >
                    {social[0]}
                  </a>
                ))}
              </div>
            </div>

            {/* Shop Links */}
            <div className="lg:col-span-3">
              <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#3B2926]">
                The Collections
              </h3>
              <ul className="mt-4 space-y-2.5 text-xs text-[#242120]/80">
                <li>
                  <Link to="/products?category=Skincare" className="hover:text-[#D9A6A0] transition">
                    Clinical Skincare & Serums
                  </Link>
                </li>
                <li>
                  <Link to="/products?category=Makeup" className="hover:text-[#D9A6A0] transition">
                    Couture Face & Blushes
                  </Link>
                </li>
                <li>
                  <Link to="/products?category=Lip+Care" className="hover:text-[#D9A6A0] transition">
                    Colour Revivers & Lip Gloss
                  </Link>
                </li>
                <li>
                  <Link to="/products?category=Perfume" className="hover:text-[#D9A6A0] transition">
                    Haute Parfums & Mists
                  </Link>
                </li>
                <li>
                  <Link to="/products?category=Body+Cream" className="hover:text-[#D9A6A0] transition">
                    Brazilian Firming Body Care
                  </Link>
                </li>
                <li>
                  <Link to="/products?sort=rating" className="hover:text-[#D9A6A0] transition">
                    Award-Winning Best Sellers
                  </Link>
                </li>
                <li>
                  <Link to="/products?sort=newest" className="hover:text-[#D9A6A0] transition">
                    Fresh Runway Arrivals
                  </Link>
                </li>
              </ul>
            </div>

            {/* Customer Concierge */}
            <div className="lg:col-span-3">
              <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#3B2926]">
                Client Concierge
              </h3>
              <ul className="mt-4 space-y-2.5 text-xs text-[#242120]/80">
                <li>
                  <Link to="/orders" className="hover:text-[#D9A6A0] transition">
                    Track Your Order
                  </Link>
                </li>
                <li>
                  <Link to="/cart" className="hover:text-[#D9A6A0] transition">
                    Shopping Bag
                  </Link>
                </li>
                <li>
                  <Link to="/wishlist" className="hover:text-[#D9A6A0] transition">
                    Saved Wishlist
                  </Link>
                </li>
                <li>
                  <Link to="/profile" className="hover:text-[#D9A6A0] transition">
                    Personal Account
                  </Link>
                </li>
                <li>
                  <a href="#shipping-policy" className="hover:text-[#D9A6A0] transition">
                    Shipping & Delivery Guidelines
                  </a>
                </li>
                <li>
                  <a href="#returns-policy" className="hover:text-[#D9A6A0] transition">
                    Hassle-Free Returns & Exchanges
                  </a>
                </li>
              </ul>
            </div>

            {/* Ethos & Contact */}
            <div className="lg:col-span-2">
              <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#3B2926]">
                Atelier & Legal
              </h3>
              <ul className="mt-4 space-y-2.5 text-xs text-[#242120]/80">
                <li>
                  <a href="#brand-story" className="hover:text-[#D9A6A0] transition">
                    Our Heritage Story
                  </a>
                </li>
                <li>
                  <a href="#clean-promise" className="hover:text-[#D9A6A0] transition">
                    Clean Beauty Standards
                  </a>
                </li>
                <li>
                  <a href="#privacy" className="hover:text-[#D9A6A0] transition">
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a href="#terms" className="hover:text-[#D9A6A0] transition">
                    Terms of Service
                  </a>
                </li>
                <li>
                  <Link to="/admin" className="hover:text-[#D9A6A0] transition">
                    Staff & Admin Portal
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Copyright Bar */}
      <div className="border-t border-[#EDE3D8] py-6 text-center text-[11px] text-[#242120]/60">
        <div className="mx-auto max-w-[1440px] px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>© {currentYear} LUMINA BEAUTY INC. ALL RIGHTS RESERVED.</p>
          <p className="tracking-wide">CRAFTED FOR YOUR RADIANT GLOW</p>
        </div>
      </div>
    </footer>
  );
}
