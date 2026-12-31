import { motion } from "framer-motion";
import { Swiper, SwiperSlide } from "swiper/react";
import {
  Navigation,
  Pagination,
  Autoplay,
  EffectCoverflow,
} from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/effect-coverflow";
import { useNavigate } from "react-router-dom";
import { FiStar } from "react-icons/fi";
import { useToast } from "../../../components/common/Toast/useToast.js";
function HeroSection() {
  const navigate = useNavigate();
  const toast = useToast();
  const products = [
    {
      id: 1,
      title: "Soft Pinch Liquid Blush",
      category: "Blush",
      brand: "Rare Beauty",
      price: 3200,
      originalPrice: 3500,
      image:
        "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&h=600&fit=crop",
      rating: 4.8,
      reviews: 245,
      discount: 9,
      badge: "Best Seller",
    },
    {
      id: 2,
      title: "Dior Addict Lip Glow Balm",
      category: "Lip Care",
      brand: "Dior",
      price: 4400,
      originalPrice: 4800,
      image:
        "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=600&h=600&fit=crop",
      rating: 4.9,
      reviews: 189,
      discount: 8,
      badge: "Couture Glow",
    },
    {
      id: 3,
      title: "Positive Light Silky Highlighter",
      category: "Highlighter",
      brand: "Rare Beauty",
      price: 3500,
      originalPrice: 3800,
      image:
        "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=600&h=600&fit=crop",
      rating: 4.7,
      reviews: 142,
      discount: 8,
      badge: "Trending",
    },
    {
      id: 4,
      title: "Nude Obsessions Eyeshadow Palette",
      category: "Eyeshadow",
      brand: "Huda Beauty",
      price: 2900,
      originalPrice: 3200,
      image:
        "https://images.unsplash.com/photo-1583241800698-e8ab01830a07?w=600&h=600&fit=crop",
      rating: 4.7,
      reviews: 312,
      discount: 9,
      badge: "Hot Deal",
    },
    {
      id: 5,
      title: "Gloss Bomb Universal Luminizer",
      category: "Lip Gloss",
      brand: "Fenty Beauty",
      price: 2450,
      originalPrice: 2800,
      image:
        "https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=600&h=600&fit=crop",
      rating: 4.8,
      reviews: 267,
      discount: 13,
      badge: "Top Rated",
    },
    {
      id: 6,
      title: "Libre Eau De Parfum Intense",
      category: "Perfume",
      brand: "Yves Saint Laurent",
      price: 8900,
      originalPrice: 9800,
      image:
        "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=600&h=600&fit=crop",
      rating: 4.9,
      reviews: 98,
      discount: 10,
      badge: "Luxury Scent",
    },
    {
      id: 7,
      title: "Retro Matte Lipstick - Ruby Woo",
      category: "Lipstick",
      brand: "MAC Cosmetics",
      price: 2150,
      originalPrice: 2400,
      image:
        "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=600&h=600&fit=crop",
      rating: 4.9,
      reviews: 423,
      discount: 10,
      badge: "Iconic",
    },
    {
      id: 8,
      title: "Lip Sleeping Mask - Berry Hydration",
      category: "Lip Care",
      brand: "Laneige",
      price: 1450,
      originalPrice: 1750,
      image:
        "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=600&h=600&fit=crop",
      rating: 4.9,
      reviews: 356,
      discount: 17,
      badge: "Cult Favorite",
    },
    {
      id: 9,
      title: "Hyaluronic Acid 2% + B5 Serum",
      category: "Serum",
      brand: "The Ordinary",
      price: 850,
      originalPrice: 1050,
      image:
        "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&h=600&fit=crop",
      rating: 4.7,
      reviews: 512,
      discount: 19,
      badge: "Clinical",
    },
    {
      id: 10,
      title: "Brazilian Bum Bum Body Cream",
      category: "Body Cream",
      brand: "Sol de Janeiro",
      price: 3600,
      originalPrice: 4000,
      image:
        "https://images.unsplash.com/photo-1617897903246-719242758050?w=600&h=600&fit=crop",
      rating: 4.9,
      reviews: 289,
      discount: 10,
      badge: "Award Winner",
    },
  ];

  const handleAddToCart = (product) => {
    if (product?.category) {
      navigate(`/products?search=${encodeURIComponent(product.category)}`);
    } else {
      navigate("/products");
    }
  };

  return (
    <section className="relative overflow-hidden bg-[var(--bg-primary,#fff)] px-5 pb-[70px] pt-[110px] transition-[background] duration-300 before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:z-0 before:h-[350px] before:bg-[linear-gradient(180deg,var(--primary-light,rgba(225,29,72,0.05))_0%,transparent_100%)] before:content-[''] max-[768px]:px-[15px] max-[768px]:pb-[60px] max-[768px]:pt-10 max-[480px]:px-[10px] max-[480px]:pb-[50px] max-[480px]:pt-[30px] [html[data-theme=dark]_&]:before:bg-[linear-gradient(180deg,rgba(99,102,241,0.05)_0%,transparent_100%)] motion-reduce:[&_*]:!transition-none motion-reduce:[&_*]:!animate-none">
      <motion.div
        className="relative z-[1] mx-auto mb-10 flex max-w-[1400px] items-center justify-between px-5 max-[1024px]:flex-col max-[1024px]:items-center max-[1024px]:gap-5 max-[1024px]:text-center"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="flex-1">
          <motion.span
            className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[var(--primary-glow,rgba(225,29,72,0.2))] bg-[var(--primary-light,#ffe4e6)] px-4 py-2 text-[13px] font-bold tracking-[0.5px] text-[var(--primary-color,#e11d48)] max-[480px]:px-3 max-[480px]:py-1.5 max-[480px]:text-[11px]"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
          >
            <FiStar className="text-sm fill-current" /> Featured Collection
          </motion.span>
          <motion.h2
            className="mb-[10px] mt-0 text-[42px] font-black leading-[1.2] tracking-[-1px] text-[var(--text-primary,#1e293b)] max-[1024px]:text-[32px] max-[768px]:text-[28px] max-[480px]:text-2xl [html[data-theme=dark]_&]:text-[#e8eaed]"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            Luxury Beauty & Cosmetics
          </motion.h2>
          <motion.p
            className="m-0 text-[17px] font-medium text-[var(--text-secondary,#64748b)] max-[768px]:text-[15px] max-[480px]:text-[14px] [html[data-theme=dark]_&]:text-[#94a3b8]"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            Curated makeup, skincare, and fragrance collections for your radiant glow
          </motion.p>
        </div>
        <motion.button
          className="group flex cursor-pointer items-center gap-2 rounded-full border border-[var(--border-color)] bg-[var(--text-primary,#0f172a)] px-6 py-3 text-[14px] font-semibold tracking-[0.3px] text-[var(--text-inverse,#fff)] shadow-[var(--shadow-sm)] transition-all duration-[250ms] hover:-translate-y-0.5 hover:border-[var(--primary-color)] hover:bg-[var(--primary-color,#e11d48)] hover:text-white hover:shadow-[0_8px_20px_var(--primary-glow)] active:translate-y-0 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[#ff6b35] focus-visible:outline-offset-2 max-[768px]:px-6 max-[768px]:py-3 max-[768px]:text-[13px] [&_svg]:transition-transform [&_svg]:duration-300 hover:[&_svg]:translate-x-1"
          onClick={() => navigate("/products")}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
        >
          View All
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </motion.button>
      </motion.div>

      <motion.div
        className="relative z-[1] mx-auto max-w-[1400px] px-[60px] max-[1024px]:px-[50px] max-[768px]:px-10 max-[480px]:px-[35px]"
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.6 }}
      >
        <Swiper
          modules={[Navigation, Pagination, Autoplay, EffectCoverflow]}
          effect="coverflow"
          grabCursor={true}
          centeredSlides={true}
          slidesPerView="auto"
          coverflowEffect={{
            rotate: 15,
            stretch: 0,
            depth: 200,
            modifier: 1,
            slideShadows: false,
          }}
          navigation={{
            prevEl: ".product-nav-prev",
            nextEl: ".product-nav-next",
          }}
          pagination={{
            el: ".product-pagination",
            clickable: true,
            dynamicBullets: true,
          }}
          autoplay={{
            delay: 3500,
            disableOnInteraction: false,
            pauseOnMouseEnter: true,
          }}
          loop={true}
          speed={800}
          breakpoints={{
            320: {
              slidesPerView: 1,
              spaceBetween: 20,
              effect: "slide",
              centeredSlides: true,
            },
            640: {
              slidesPerView: 2,
              spaceBetween: 30,
              effect: "slide",
              centeredSlides: false,
            },
            1024: {
              slidesPerView: 3,
              spaceBetween: 40,
              effect: "coverflow",
              centeredSlides: true,
            },
          }}
          className="overflow-visible py-[30px] pb-[60px]"
        >
          {products.map((product) => (
            <SwiperSlide key={product.id}>
              <motion.div
                className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--border-color,rgba(0,0,0,0.08))] bg-[var(--card-bg,#fff)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] transition-all duration-[400ms] [transition-timing-function:cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-2 hover:border-[rgba(255,107,53,0.3)] hover:shadow-[0_12px_40px_rgba(0,0,0,0.12)] [html[data-theme=dark]_&]:border-[rgba(255,255,255,0.1)] [html[data-theme=dark]_&]:bg-[#1e293b] [html[data-theme=dark]_&]:hover:border-[rgba(255,107,53,0.4)] [html[data-theme=dark]_&]:hover:shadow-[0_12px_40px_rgba(0,0,0,0.4)]"
                whileHover={{ y: -10 }}
                transition={{ duration: 0.3 }}
              >
                {product.badge && (
                  <div className="absolute left-3 top-3 z-[2] rounded-full bg-[linear-gradient(135deg,#ff6b35_0%,#ff8c42_100%)] px-[14px] py-1.5 shadow-[0_2px_8px_rgba(255,107,53,0.3)] [&_span]:text-[11px] [&_span]:font-extrabold [&_span]:uppercase [&_span]:tracking-[0.5px] [&_span]:text-white">
                    <span>{product.badge}</span>
                  </div>
                )}

                <div className="relative flex h-[280px] w-full items-center justify-center overflow-hidden bg-[var(--card-image-bg,#f8f9fa)] p-5 max-[768px]:h-[220px] max-[480px]:h-[200px] [html[data-theme=dark]_&]:bg-[#0f172a]">
                  <img
                    src={product.image}
                    alt={product.title}
                    className="h-full w-full object-cover transition-transform duration-500 [transition-timing-function:cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-110"
                    loading="lazy"
                  />

                  <div className="absolute inset-0 flex items-center justify-center bg-[rgba(0,0,0,0.6)] opacity-0 backdrop-blur-[4px] transition-all duration-300 group-hover:opacity-100">
                    <button
                      className="flex -translate-y-5 cursor-pointer items-center gap-2 rounded-full border-0 bg-white px-6 py-3 text-[13px] font-bold text-[#1e3a5f] transition-all duration-300 group-hover:translate-y-0 hover:-translate-y-0.5 hover:bg-[#ff6b35] hover:text-white"
                      onClick={() =>
                        navigate(`/products?search=${product.category}`)
                      }
                    >
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                      Quick View
                    </button>
                  </div>

                  {product.discount && (
                    <div className="absolute right-3 top-3 z-[2] rounded-full bg-[linear-gradient(135deg,#10b981_0%,#059669_100%)] px-3 py-1.5 shadow-[0_2px_8px_rgba(16,185,129,0.3)] [&_span]:text-[12px] [&_span]:font-extrabold [&_span]:text-white">
                      <span>-{product.discount}%</span>
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col gap-3 p-5 max-[480px]:p-4">
                  <div className="inline-block w-fit rounded-full bg-[rgba(255,107,53,0.1)] px-3 py-[5px] text-[11px] font-bold uppercase tracking-[0.8px] text-[#ff6b35]">{product.category}</div>
                  <h3 className="mb-0 mt-0 min-h-[44px] overflow-hidden text-ellipsis text-[16px] font-bold leading-[1.4] text-[var(--text-primary)] transition-colors duration-300 [display:-webkit-box] [-webkit-box-orient:vertical] [-webkit-line-clamp:2] group-hover:text-[#ff6b35] max-[480px]:min-h-10 max-[480px]:text-[14px] [html[data-theme=dark]_&]:text-[#e8eaed]">{product.title}</h3>

                  <div className="flex items-center gap-2">
                    <div className="flex gap-0.5">
                      {[...Array(5)].map((_, i) => (
                        <FiStar
                          key={i}
                          className={`text-[14px] transition-colors duration-300 ${i < Math.floor(product.rating) ? "text-[#fbbf24] fill-current" : "text-[#e2e8f0]"}`}
                        />
                      ))}
                    </div>
                    <span className="text-[13px] font-semibold text-[var(--text-secondary,#64748b)]">
                      {product.rating} ({product.reviews})
                    </span>
                  </div>

                  <div className="mt-auto flex items-center justify-between gap-[10px] border-t border-[var(--border-color,#f1f5f9)] py-3 [html[data-theme=dark]_&]:border-[rgba(255,255,255,0.1)]">
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-black leading-none text-[var(--text-primary,#1e3a5f)] max-[480px]:text-xl [html[data-theme=dark]_&]:text-white">
                        ₹{Number(product.price).toLocaleString("en-IN")}
                      </span>
                      {product.originalPrice && (
                        <span className="text-[16px] font-semibold text-[var(--text-muted,#94a3b8)] line-through">
                          ₹{Number(product.originalPrice).toLocaleString("en-IN")}
                        </span>
                      )}
                    </div>
                  </div>

                  <motion.button
                    className="relative mt-3 flex w-full cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-full border-0 bg-[var(--button-primary,#1e3a5f)] px-5 py-[14px] text-[14px] font-bold text-white shadow-[0_4px_16px_rgba(30,58,95,0.2)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#ff6b35] hover:shadow-[0_8px_24px_rgba(255,107,53,0.3)] active:translate-y-0 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[#ff6b35] focus-visible:outline-offset-2 [&_svg]:transition-transform [&_svg]:duration-300 hover:[&_svg]:scale-110"
                    onClick={() => handleAddToCart(product)}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <circle cx="9" cy="21" r="1" />
                      <circle cx="20" cy="21" r="1" />
                      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                    </svg>
                    Add to Cart
                  </motion.button>
                </div>
              </motion.div>
            </SwiperSlide>
          ))}
        </Swiper>

        <motion.button
          className="product-nav-prev absolute left-0 top-1/2 z-10 flex h-[50px] w-[50px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-2 border-[var(--border-color,rgba(0,0,0,0.1))] bg-[var(--card-bg,#fff)] text-[var(--text-primary,#1e3a5f)] shadow-[0_4px_16px_rgba(0,0,0,0.08)] transition-all duration-300 hover:border-transparent hover:bg-[#ff6b35] hover:text-white hover:shadow-[0_8px_24px_rgba(255,107,53,0.3)] [&.swiper-button-disabled]:cursor-not-allowed [&.swiper-button-disabled]:opacity-30 max-[1024px]:h-[45px] max-[1024px]:w-[45px] max-[768px]:h-10 max-[768px]:w-10 max-[480px]:h-[35px] max-[480px]:w-[35px] [html[data-theme=dark]_&]:border-[rgba(255,255,255,0.1)] [html[data-theme=dark]_&]:bg-[#1e293b] [html[data-theme=dark]_&]:text-[#e8eaed]"
          whileHover={{ scale: 1.1, x: -5 }}
          whileTap={{ scale: 0.9 }}
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          >
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </motion.button>

        <motion.button
          className="product-nav-next absolute right-0 top-1/2 z-10 flex h-[50px] w-[50px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-2 border-[var(--border-color,rgba(0,0,0,0.1))] bg-[var(--card-bg,#fff)] text-[var(--text-primary,#1e3a5f)] shadow-[0_4px_16px_rgba(0,0,0,0.08)] transition-all duration-300 hover:border-transparent hover:bg-[#ff6b35] hover:text-white hover:shadow-[0_8px_24px_rgba(255,107,53,0.3)] [&.swiper-button-disabled]:cursor-not-allowed [&.swiper-button-disabled]:opacity-30 max-[1024px]:h-[45px] max-[1024px]:w-[45px] max-[768px]:h-10 max-[768px]:w-10 max-[480px]:h-[35px] max-[480px]:w-[35px] [html[data-theme=dark]_&]:border-[rgba(255,255,255,0.1)] [html[data-theme=dark]_&]:bg-[#1e293b] [html[data-theme=dark]_&]:text-[#e8eaed]"
          whileHover={{ scale: 1.1, x: 5 }}
          whileTap={{ scale: 0.9 }}
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          >
            <path d="M9 18l6-6-6-6" />
          </svg>
        </motion.button>
      </motion.div>

      <div className="mt-10 flex justify-center gap-2 [&_.swiper-pagination-bullet]:mx-1 [&_.swiper-pagination-bullet]:h-[10px] [&_.swiper-pagination-bullet]:w-[10px] [&_.swiper-pagination-bullet]:rounded-full [&_.swiper-pagination-bullet]:bg-[var(--text-muted,#cbd5e1)] [&_.swiper-pagination-bullet]:opacity-100 [&_.swiper-pagination-bullet]:transition-all [&_.swiper-pagination-bullet]:duration-300 [&_.swiper-pagination-bullet-active]:w-7 [&_.swiper-pagination-bullet-active]:rounded-[5px] [&_.swiper-pagination-bullet-active]:bg-[#ff6b35]" />
    </section>
  );
}

export default HeroSection;
