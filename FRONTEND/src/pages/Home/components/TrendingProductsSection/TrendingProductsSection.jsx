import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Pagination from "../../../../components/common/Pagination/Pagination";
import { getProducts } from "../../../../services/productService.js";
import { resolveImage, FALLBACK_IMAGE } from "../../../../utils/resolveImage.js";

function TrendingProductsSection() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(8); // 8 products per page
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    getProducts({ limit: 24, sort: "rating" })
      .then((response) => {
        const productsData =
          response?.data?.products || response?.data || response?.products || [];
        if (!Array.isArray(productsData)) {
          throw new Error("The product service returned an invalid response.");
        }
        if (active) setProducts(productsData);
      })
      .catch((fetchError) => {
        if (active) setError(fetchError.message || "Unable to load products.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleProductClick = (id) => {
    if (id) {
      navigate(`/products/${id}`);
    } else {
      navigate("/products");
    }
  };

  const calculateDiscount = (item) => {
    if (
      Number.isFinite(Number(item.originalPrice)) &&
      Number(item.originalPrice) > Number(item.price) &&
      Number(item.price) > 0
    ) {
      return Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100);
    }
    return 0;
  };

  // Pagination calculations
  const totalPages = Math.ceil(products.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentProducts = products.slice(indexOfFirstItem, indexOfLastItem);

  // Handle page change
  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 800, behavior: "smooth" });
  };

  if (loading) {
    return (
      <div className="product-showcase-section [width:100%] [background-color:var(--bg-primary)] [padding:60px_0] [font-family:'Gilroy',_-apple-system,_BlinkMacSystemFont,_'Segoe_UI',_sans-serif] [transition:background-color_0.3s_ease] [@media(max-width:992px)]:[padding:50px_0] [@media(max-width:768px)]:[padding:40px_0] [@media(max-width:480px)]:[padding:30px_0]">
        <div className="product-showcase-container [max-width:1440px] [margin:0_auto] [padding:0_20px] [@media(max-width:768px)]:[padding:0_15px]">
          <div className="showcase-header [text-align:center] [margin-bottom:50px] [@media(max-width:992px)]:[margin-bottom:40px] [@media(max-width:768px)]:[margin-bottom:30px]">
            <h2 className="showcase-title [font-size:32px] [font-weight:700] [color:var(--text-primary)] [letter-spacing:2px] [text-transform:uppercase] [margin:0_0_10px_0] [position:relative] [display:inline-block] [&::after]:[content:''] [&::after]:[position:absolute] [&::after]:[bottom:-8px] [&::after]:[left:50%] [&::after]:[transform:translateX(-50%)] [&::after]:[width:80px] [&::after]:[height:4px] [&::after]:[background:linear-gradient(_90deg,_var(--primary-color),_var(--secondary-color)_)] [&::after]:[border-radius:2px] [@media(max-width:1200px)]:[font-size:28px] [@media(max-width:992px)]:[font-size:26px] [@media(max-width:768px)]:[font-size:24px] [@media(max-width:480px)]:[font-size:22px] [@media(max-width:480px)]:[&::after]:[width:60px] [@media(max-width:480px)]:[&::after]:[height:3px]">BESTSELLERS & TRENDING</h2>
            <p className="showcase-subtitle [font-size:16px] [color:var(--text-secondary)] [margin:15px_0_0_0] [font-weight:400] [@media(max-width:992px)]:[font-size:15px] [@media(max-width:768px)]:[font-size:14px] [@media(max-width:480px)]:[font-size:14px]">Discover our curated collection of luxury cosmetics</p>
          </div>
          <div className="product-showcase-grid [display:grid] [grid-template-columns:repeat(auto-fill,_minmax(280px,_1fr))] [gap:24px] [margin-bottom:50px] [@media(max-width:1440px)]:[grid-template-columns:repeat(4,_1fr)] [@media(max-width:1440px)]:[gap:20px] [@media(max-width:1200px)]:[grid-template-columns:repeat(3,_1fr)] [@media(max-width:1200px)]:[gap:18px] [@media(max-width:992px)]:[grid-template-columns:repeat(3,_1fr)] [@media(max-width:992px)]:[gap:16px] [@media(max-width:768px)]:[grid-template-columns:repeat(2,_1fr)] [@media(max-width:768px)]:[gap:16px] [@media(max-width:480px)]:[grid-template-columns:1fr] [@media(max-width:480px)]:[gap:20px]">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="product-showcase-card showcase-skeleton [position:relative] [background:linear-gradient(145deg,_var(--bg-card),_var(--bg-secondary))] [border:2px_solid_var(--border-color)] [border-radius:20px] [overflow:hidden] [cursor:pointer] [transition:all_0.4s_cubic-bezier(0.34,_1.56,_0.64,_1)] [box-shadow:0_4px_15px_rgba(0,_0,_0,_0.08)] [height:auto] [display:flex] [flex-direction:column] [backdrop-filter:blur(10px)] hover:[transform:translateY(-8px)_scale(1.02)] hover:[box-shadow:0_20px_50px_rgba(99,_102,_241,_0.3),_0_0_30px_rgba(139,_92,_246,_0.2)] hover:[border-color:rgba(99,_102,_241,_0.5)] [&::before]:[content:''] [&::before]:[position:absolute] [&::before]:[top:0] [&::before]:[left:0] [&::before]:[right:0] [&::before]:[bottom:0] [&::before]:[background:linear-gradient(_135deg,_rgba(99,_102,_241,_0.05)_0%,_rgba(139,_92,_246,_0.05)_100%_)] [&::before]:[opacity:0] [&::before]:[transition:opacity_0.4s_ease] [&::before]:[pointer-events:none] [&::before]:[z-index:0] [&:hover::before]:[opacity:1] [&_.showcase-image]:[transform:scale(1.12)_rotate(2deg)] [&_.showcase-image]:[filter:drop-shadow(0_8px_20px_rgba(0,_0,_0,_0.15))] [&_.showcase-overlay]:[opacity:1] [&_.showcase-product-title]:[color:#6366f1] [&::before]:[background:linear-gradient(_135deg,_rgba(255,_63,_108,_0.03)_0%,_rgba(0,_188,_212,_0.03)_100%_)] [&::before]:[z-index:1] [@media(max-width:768px)]:[border-radius:16px] [@media(max-width:480px)]:[border-radius:16px] focus:[outline:2px_solid_var(--primary-color)] focus:[outline-offset:2px] [@media(prefers-reduced-motion:reduce)]:[transition:none] [@media(prefers-reduced-motion:reduce)]:[animation:none] print:[break-inside:avoid] print:[box-shadow:none] print:[border:1px_solid_#ddd] [pointer-events:none] [cursor:default] [[data-theme=dark]_&]:[background:linear-gradient(145deg,_#1e293b,_#0f172a)] [[data-theme=dark]_&]:[border-color:rgba(139,_92,_246,_0.2)] [[data-theme=dark]_&]:[box-shadow:0_4px_15px_rgba(0,_0,_0,_0.3)] [[data-theme=dark]_&]:hover:[box-shadow:0_20px_50px_rgba(99,_102,_241,_0.4),_0_0_30px_rgba(139,_92,_246,_0.3)] [[data-theme=dark]_&]:hover:[border-color:rgba(99,_102,_241,_0.6)] [&:hover_.showcase-product-title]:[[data-theme=dark]_&]:[color:#a78bfa]">
                <div className="skeleton-image-box [width:100%] [height:280px] [background:linear-gradient(90deg,_var(--bg-secondary)_25%,_var(--border-light)_50%,_var(--bg-secondary)_75%)] [background-size:200%_100%] [animation:shimmer_1.5s_infinite]" />
                <div className="skeleton-text-lines [padding:20px] [display:flex] [flex-direction:column] [gap:12px]">
                  <div className="skeleton-line sm [height:14px] [border-radius:4px] [background:linear-gradient(90deg,_var(--bg-secondary)_25%,_var(--border-light)_50%,_var(--bg-secondary)_75%)] [background-size:200%_100%] [animation:shimmer_1.5s_infinite] [width:40%]" />
                  <div className="skeleton-line md [height:14px] [border-radius:4px] [background:linear-gradient(90deg,_var(--bg-secondary)_25%,_var(--border-light)_50%,_var(--bg-secondary)_75%)] [background-size:200%_100%] [animation:shimmer_1.5s_infinite] [width:80%] [height:18px]" />
                  <div className="skeleton-line lg [height:14px] [border-radius:4px] [background:linear-gradient(90deg,_var(--bg-secondary)_25%,_var(--border-light)_50%,_var(--bg-secondary)_75%)] [background-size:200%_100%] [animation:shimmer_1.5s_infinite] [width:60%]" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="product-showcase-section [width:100%] [background-color:var(--bg-primary)] [padding:60px_0] [font-family:'Gilroy',_-apple-system,_BlinkMacSystemFont,_'Segoe_UI',_sans-serif] [transition:background-color_0.3s_ease] [@media(max-width:992px)]:[padding:50px_0] [@media(max-width:768px)]:[padding:40px_0] [@media(max-width:480px)]:[padding:30px_0]">
        <div className="product-showcase-container [max-width:1440px] [margin:0_auto] [padding:0_20px] [@media(max-width:768px)]:[padding:0_15px]" role="alert">
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="product-showcase-section [width:100%] [background-color:var(--bg-primary)] [padding:60px_0] [font-family:'Gilroy',_-apple-system,_BlinkMacSystemFont,_'Segoe_UI',_sans-serif] [transition:background-color_0.3s_ease] [@media(max-width:992px)]:[padding:50px_0] [@media(max-width:768px)]:[padding:40px_0] [@media(max-width:480px)]:[padding:30px_0]">
      <div className="product-showcase-container [max-width:1440px] [margin:0_auto] [padding:0_20px] [@media(max-width:768px)]:[padding:0_15px]">
        {/* Section Header */}
        <div className="showcase-header [text-align:center] [margin-bottom:50px] [@media(max-width:992px)]:[margin-bottom:40px] [@media(max-width:768px)]:[margin-bottom:30px]">
          <h2 className="showcase-title [font-size:32px] [font-weight:700] [color:var(--text-primary)] [letter-spacing:2px] [text-transform:uppercase] [margin:0_0_10px_0] [position:relative] [display:inline-block] [&::after]:[content:''] [&::after]:[position:absolute] [&::after]:[bottom:-8px] [&::after]:[left:50%] [&::after]:[transform:translateX(-50%)] [&::after]:[width:80px] [&::after]:[height:4px] [&::after]:[background:linear-gradient(_90deg,_var(--primary-color),_var(--secondary-color)_)] [&::after]:[border-radius:2px] [@media(max-width:1200px)]:[font-size:28px] [@media(max-width:992px)]:[font-size:26px] [@media(max-width:768px)]:[font-size:24px] [@media(max-width:480px)]:[font-size:22px] [@media(max-width:480px)]:[&::after]:[width:60px] [@media(max-width:480px)]:[&::after]:[height:3px]">
            BESTSELLERS & TRENDING
          </h2>
          <p className="showcase-subtitle [font-size:16px] [color:var(--text-secondary)] [margin:15px_0_0_0] [font-weight:400] [@media(max-width:992px)]:[font-size:15px] [@media(max-width:768px)]:[font-size:14px] [@media(max-width:480px)]:[font-size:14px]">
            Discover our curated collection of luxury beauty essentials
          </p>
        </div>

        {/* Products Grid */}
        <div className="product-showcase-grid [display:grid] [grid-template-columns:repeat(auto-fill,_minmax(280px,_1fr))] [gap:24px] [margin-bottom:50px] [@media(max-width:1440px)]:[grid-template-columns:repeat(4,_1fr)] [@media(max-width:1440px)]:[gap:20px] [@media(max-width:1200px)]:[grid-template-columns:repeat(3,_1fr)] [@media(max-width:1200px)]:[gap:18px] [@media(max-width:992px)]:[grid-template-columns:repeat(3,_1fr)] [@media(max-width:992px)]:[gap:16px] [@media(max-width:768px)]:[grid-template-columns:repeat(2,_1fr)] [@media(max-width:768px)]:[gap:16px] [@media(max-width:480px)]:[grid-template-columns:1fr] [@media(max-width:480px)]:[gap:20px]">
          {currentProducts.map((item) => {
            const discount = calculateDiscount(item);
            const originalPrice = Number(item.originalPrice) || 0;
            const productId = item._id || item.id;
            const title = item.name || item.title;
            const categoryDisplay = [item.brand, item.category]
              .filter((value) => typeof value === "string" && value.trim())
              .join(" · ");

            return (
              <div
                key={productId}
                className="product-showcase-card [position:relative] [background:linear-gradient(145deg,_var(--bg-card),_var(--bg-secondary))] [border:2px_solid_var(--border-color)] [border-radius:20px] [overflow:hidden] [cursor:pointer] [transition:all_0.4s_cubic-bezier(0.34,_1.56,_0.64,_1)] [box-shadow:0_4px_15px_rgba(0,_0,_0,_0.08)] [height:auto] [display:flex] [flex-direction:column] [backdrop-filter:blur(10px)] hover:[transform:translateY(-8px)_scale(1.02)] hover:[box-shadow:0_20px_50px_rgba(99,_102,_241,_0.3),_0_0_30px_rgba(139,_92,_246,_0.2)] hover:[border-color:rgba(99,_102,_241,_0.5)] [&::before]:[content:''] [&::before]:[position:absolute] [&::before]:[top:0] [&::before]:[left:0] [&::before]:[right:0] [&::before]:[bottom:0] [&::before]:[background:linear-gradient(_135deg,_rgba(99,_102,_241,_0.05)_0%,_rgba(139,_92,_246,_0.05)_100%_)] [&::before]:[opacity:0] [&::before]:[transition:opacity_0.4s_ease] [&::before]:[pointer-events:none] [&::before]:[z-index:0] [&:hover::before]:[opacity:1] [&_.showcase-image]:[transform:scale(1.12)_rotate(2deg)] [&_.showcase-image]:[filter:drop-shadow(0_8px_20px_rgba(0,_0,_0,_0.15))] [&_.showcase-overlay]:[opacity:1] [&_.showcase-product-title]:[color:#6366f1] [&::before]:[background:linear-gradient(_135deg,_rgba(255,_63,_108,_0.03)_0%,_rgba(0,_188,_212,_0.03)_100%_)] [&::before]:[z-index:1] [@media(max-width:768px)]:[border-radius:16px] [@media(max-width:480px)]:[border-radius:16px] focus:[outline:2px_solid_var(--primary-color)] focus:[outline-offset:2px] [@media(prefers-reduced-motion:reduce)]:[transition:none] [@media(prefers-reduced-motion:reduce)]:[animation:none] print:[break-inside:avoid] print:[box-shadow:none] print:[border:1px_solid_#ddd] [[data-theme=dark]_&]:[background:linear-gradient(145deg,_#1e293b,_#0f172a)] [[data-theme=dark]_&]:[border-color:rgba(139,_92,_246,_0.2)] [[data-theme=dark]_&]:[box-shadow:0_4px_15px_rgba(0,_0,_0,_0.3)] [[data-theme=dark]_&]:hover:[box-shadow:0_20px_50px_rgba(99,_102,_241,_0.4),_0_0_30px_rgba(139,_92,_246,_0.3)] [[data-theme=dark]_&]:hover:[border-color:rgba(99,_102,_241,_0.6)] [&:hover_.showcase-product-title]:[[data-theme=dark]_&]:[color:#a78bfa]"
                onClick={() => handleProductClick(productId)}
              >
                <div className="showcase-image-wrapper [position:relative] [width:100%] [height:320px] [overflow:hidden] [background:linear-gradient(_180deg,_var(--bg-card)_0%,_var(--bg-secondary)_100%_)] [display:flex] [align-items:center] [justify-content:center] [padding:30px] [border-bottom:2px_solid_var(--border-color)] [@media(max-width:1200px)]:[height:280px] [@media(max-width:992px)]:[height:260px] [@media(max-width:992px)]:[padding:15px] [@media(max-width:768px)]:[height:260px] [@media(max-width:768px)]:[padding:20px] [@media(max-width:480px)]:[height:260px] [@media(max-width:480px)]:[padding:20px] [[data-theme=dark]_&]:[background:linear-gradient(180deg,_#1e293b_0%,_#0f172a_100%_)] [[data-theme=dark]_&]:[border-bottom-color:rgba(139,_92,_246,_0.2)]">
                  <img
                    src={resolveImage(item.image)}
                    alt={title}
                    loading="lazy"
                    decoding="async"
                    className="showcase-image [width:100%] [height:100%] [object-fit:contain] [transition:all_0.5s_cubic-bezier(0.34,_1.56,_0.64,_1)] [filter:drop-shadow(0_4px_12px_rgba(0,_0,_0,_0.1))] [@media(prefers-reduced-motion:reduce)]:[transition:none] [@media(prefers-reduced-motion:reduce)]:[animation:none]"
                    onError={(e) => {
                      e.target.src = FALLBACK_IMAGE;
                    }}
                  />
                  <div className="showcase-overlay [position:absolute] [top:0] [left:0] [right:0] [bottom:0] [background:linear-gradient(rgba(0,_0,_0,_0)_0%,_rgba(0,_0,_0,_0.05)_100%)] [opacity:0] [transition:opacity_0.4s_ease] [@media(prefers-reduced-motion:reduce)]:[transition:none] [@media(prefers-reduced-motion:reduce)]:[animation:none]"></div>
                  {discount >= 20 && (
                    <div className="showcase-badge [position:absolute] [top:15px] [right:15px] [background:linear-gradient(135deg,_#ff6b35_0%,_#ff8c42_100%)] [color:#ffffff] [padding:8px_16px] [border-radius:100px] [font-size:12px] [font-weight:800] [letter-spacing:0.5px] [text-transform:uppercase] [box-shadow:0_4px_15px_rgba(255,_107,_53,_0.4)] [animation:badgePulse_2s_ease-in-out_infinite] [z-index:2] [@media(max-width:768px)]:[font-size:11px] [@media(max-width:768px)]:[padding:6px_12px] [@media(max-width:480px)]:[font-size:11px] [@media(max-width:480px)]:[padding:6px_12px] [@media(max-width:480px)]:[top:15px] [@media(max-width:480px)]:[right:15px] [@media(prefers-reduced-motion:reduce)]:[transition:none] [@media(prefers-reduced-motion:reduce)]:[animation:none] print:[background:#333]">
                      {discount}% OFF
                    </div>
                  )}
                </div>
                <div className="showcase-content [padding:24px] [display:flex] [flex-direction:column] [gap:12px] [flex:1] [background-color:var(--bg-card)] [position:relative] [z-index:1] [@media(max-width:768px)]:[padding:18px] [@media(max-width:480px)]:[padding:20px] [@media(max-width:480px)]:[gap:12px] [[data-theme=dark]_&]:[background-color:#1e293b]">
                  {categoryDisplay && (
                    <div className="showcase-category [font-size:13px] [font-weight:700] [color:var(--primary-color)] [text-transform:uppercase] [letter-spacing:0.6px] [margin-bottom:4px] [overflow-wrap:anywhere] [@media(max-width:768px)]:[font-size:12px]">
                      {categoryDisplay}
                    </div>
                  )}
                  <h3 className="showcase-product-title [font-size:15px] [font-weight:600] [color:var(--text-primary)] [margin:0] [line-height:1.5] [overflow:hidden] [display:-webkit-box] [-webkit-line-clamp:2] [-webkit-box-orient:vertical] [min-height:45px] [transition:color_0.3s_ease] [@media(max-width:992px)]:[font-size:14px] [@media(max-width:768px)]:[font-size:14px] [@media(max-width:768px)]:[min-height:42px] [@media(max-width:480px)]:[font-size:15px] [@media(max-width:480px)]:[min-height:45px] [[data-theme=dark]_&]:[color:#e2e8f0]">
                    {title}
                  </h3>
                  <div className="showcase-rating [display:flex] [align-items:center] [gap:8px] [padding:8px_0] [border-top:1px_solid_var(--border-color)] [border-bottom:1px_solid_var(--border-color)] [[data-theme=dark]_&]:[border-top-color:rgba(139,_92,_246,_0.2)] [[data-theme=dark]_&]:[border-bottom-color:rgba(139,_92,_246,_0.2)]">
                    <span className="rating-stars [color:#fbbf24] [font-weight:700] [font-size:14px] [display:flex] [align-items:center] [gap:4px] [@media(max-width:768px)]:[font-size:13px] [@media(max-width:480px)]:[font-size:13px]">
                      ⭐ {typeof item.rating === "object" ? item.rating.rate : (item.rating || 4.5)}
                    </span>
                    <span className="rating-count [color:var(--text-secondary)] [font-weight:500] [font-size:13px] [@media(max-width:768px)]:[font-size:12px] [@media(max-width:480px)]:[font-size:12px]">
                      ({typeof item.rating === "object" ? item.rating.count : (item.reviews || 84)})
                    </span>
                  </div>
                  <div className="showcase-price-section [margin-top:auto] [padding-top:12px] [@media(max-width:480px)]:[padding-top:12px]">
                    <div className="showcase-prices [display:flex] [align-items:center] [gap:12px] [margin-bottom:8px] [@media(max-width:480px)]:[gap:12px] [@media(max-width:480px)]:[margin-bottom:8px]">
                      <span className="showcase-current-price [font-size:24px] [font-weight:800] [color:var(--text-primary)] [letter-spacing:-0.5px] [overflow-wrap:anywhere] [@media(max-width:768px)]:[font-size:20px]">
                        ₹{Number(item.price || 0).toLocaleString("en-IN")}
                      </span>
                      {originalPrice > item.price && (
                        <span className="showcase-original-price [font-size:16px] [color:var(--text-secondary)] [text-decoration:line-through] [font-weight:600] [opacity:0.7] [@media(max-width:768px)]:[font-size:14px] [overflow-wrap:anywhere]">
                          ₹{originalPrice.toLocaleString("en-IN")}
                        </span>
                      )}
                    </div>
                    {discount > 0 && (
                      <div className="showcase-discount [font-size:14px] [color:#10b981] [font-weight:700] [background:rgba(16,_185,_129,_0.1)] [padding:4px_10px] [border-radius:100px] [text-transform:uppercase] [letter-spacing:0.5px] [@media(max-width:768px)]:[font-size:13px] [@media(max-width:480px)]:[font-size:13px]">
                        Save {discount}%
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Pagination */}
        {products.length > 0 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
            itemsPerPage={itemsPerPage}
            totalItems={products.length}
          />
        )}
      </div>
    </div>
  );
}

export default TrendingProductsSection;
