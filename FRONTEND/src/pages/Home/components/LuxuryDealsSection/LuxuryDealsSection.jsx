import { useNavigate } from "react-router-dom";

/**
 * Luxury Beauty & Couture Cosmetics Deals Showcase
 * 100% Real Luxury Beauty Houses (Dior, Rare Beauty, YSL, Huda Beauty, Laneige, etc.)
 */
function LuxuryDealsSection() {
  const navigate = useNavigate();

  // Real Luxury Beauty & Couture Makeup Deals
  const luxuryDeals = [
    {
      id: 1,
      title: "Couture Glow & Lip Reviver",
      brands: ["Dior", "Backstage"],
      discount: "Min. 15% Off",
      category: "Lipstick",
      image:
        "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=500&h=600&fit=crop",
    },
    {
      id: 2,
      title: "Dewy Radiance & Silky Blush",
      brands: ["Rare Beauty", "Selena Gomez"],
      discount: "Min. 20% Off",
      category: "Blush",
      image:
        "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=500&h=600&fit=crop",
    },
    {
      id: 3,
      title: "Velvet Pigments & Glam Eyes",
      brands: ["Huda Beauty", "Kayali"],
      discount: "Min. 25% Off",
      category: "Eyeshadow",
      image:
        "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=500&h=600&fit=crop",
    },
    {
      id: 4,
      title: "Iconic Couture Scent & Aura",
      brands: ["Yves Saint Laurent", "Libre"],
      discount: "Flat 10% Off",
      category: "Perfume",
      image:
        "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=500&h=600&fit=crop",
    },
    {
      id: 5,
      title: "Clinical Hydration & Youth",
      brands: ["The Ordinary", "Clinical"],
      discount: "Special Edition",
      category: "Serum",
      image:
        "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=500&h=600&fit=crop",
    },
  ];

  // Iconic Top Beauty Brands to Bag
  const topBeautyBrands = [
    {
      id: 6,
      brand: "DIOR BEAUTY",
      discount: "HAUTE PARFUMERIE",
      image:
        "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=400&h=400&fit=crop",
      query: "Dior",
    },
    {
      id: 7,
      brand: "RARE BEAUTY",
      discount: "VIRAL RADIANCE",
      image:
        "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400&h=400&fit=crop",
      query: "Rare Beauty",
    },
    {
      id: 8,
      brand: "HUDA BEAUTY",
      discount: "GLAM OBSESSIONS",
      image:
        "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=400&h=400&fit=crop",
      query: "Huda Beauty",
    },
    {
      id: 9,
      brand: "MAC COSMETICS",
      discount: "STUDIO MATTE ICONS",
      image:
        "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=400&h=400&fit=crop",
      query: "MAC",
    },
    {
      id: 10,
      brand: "LANEIGE",
      discount: "BERRY SLEEP MASKS",
      image:
        "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=400&h=400&fit=crop",
      query: "Laneige",
    },
    {
      id: 11,
      brand: "SOL DE JANEIRO",
      discount: "BRAZILIAN BUM BUM",
      image:
        "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=400&h=400&fit=crop",
      query: "Sol de Janeiro",
    },
  ];

  const handleProductClick = (category) => {
    navigate(`/products?category=${encodeURIComponent(category)}`);
  };

  const handleBrandClick = (query) => {
    navigate(`/products?search=${encodeURIComponent(query)}`);
  };

  return (
    <div className="luxury-deals-section [width:100%] [background-color:var(--bg-primary)] [padding:40px_0] [font-family:'Gilroy',_-apple-system,_BlinkMacSystemFont,_'Segoe_UI',_sans-serif] [transition:background-color_0.3s_ease] [@media(max-width:768px)]:[padding:30px_0]">
      {/* Top Beauty Deals Grid */}
      <div className="luxury-container [max-width:1440px] [margin:0_auto] [padding:0_20px] [margin-bottom:60px] [@media(max-width:768px)]:[padding:0_15px] [@media(max-width:768px)]:[margin-bottom:40px]">
        <div className="section-header [margin-bottom:24px] [text-align:left]">
          <h2 className="section-title [font-size:26px] [font-weight:700] [color:var(--text-primary)] [letter-spacing:1px] [text-transform:uppercase] [margin:0] [padding-bottom:8px] [border-bottom:3px_solid_var(--primary-color)] [display:inline-block] [@media(max-width:768px)]:[font-size:20px]">
            Curated Luxury Beauty Houses
          </h2>
        </div>

        <div className="luxury-deals-grid [display:grid] [grid-template-columns:repeat(5,_1fr)] [gap:20px] [margin-bottom:20px] [@media(max-width:1440px)]:[grid-template-columns:repeat(5,_1fr)] [@media(max-width:1440px)]:[gap:18px] [@media(max-width:1200px)]:[grid-template-columns:repeat(4,_1fr)] [@media(max-width:1200px)]:[gap:16px] [@media(max-width:992px)]:[grid-template-columns:repeat(3,_1fr)] [@media(max-width:992px)]:[gap:15px] [@media(max-width:768px)]:[grid-template-columns:repeat(2,_1fr)] [@media(max-width:768px)]:[gap:12px] [@media(max-width:576px)]:[grid-template-columns:repeat(2,_1fr)] [@media(max-width:576px)]:[gap:10px]">
          {luxuryDeals.map((deal) => (
            <div
              key={deal.id}
              className="luxury-deal-card [position:relative] [background-color:var(--bg-card)] [border-radius:8px] [overflow:hidden] [cursor:pointer] [transition:all_0.4s_cubic-bezier(0.4,_0,_0.2,_1)] [box-shadow:0_2px_8px_rgba(0,_0,_0,_0.08)] [height:450px] [display:flex] [flex-direction:column] hover:[transform:translateY(-8px)] hover:[box-shadow:0_12px_24px_rgba(0,_0,_0,_0.15)] [&_.luxury-image]:[transform:scale(1.08)] [&_.luxury-overlay]:[opacity:1] [@media(max-width:1200px)]:[height:420px] [@media(max-width:992px)]:[height:400px] [@media(max-width:768px)]:[height:360px] [@media(max-width:576px)]:[height:320px]"
              onClick={() => handleProductClick(deal.category)}
            >
              <div className="luxury-image-wrapper [position:relative] [width:100%] [height:320px] [overflow:hidden] [background-color:var(--bg-secondary)] [@media(max-width:1200px)]:[height:300px] [@media(max-width:992px)]:[height:280px] [@media(max-width:768px)]:[height:250px] [@media(max-width:576px)]:[height:220px]">
                <img
                  src={deal.image}
                  alt={deal.title}
                  loading="lazy"
                  decoding="async"
                  className="luxury-image [width:100%] [height:100%] [object-fit:cover] [transition:transform_0.6s_cubic-bezier(0.4,_0,_0.2,_1)]"
                />
                <div className="luxury-overlay [position:absolute] [top:0] [left:0] [right:0] [bottom:0] [background:linear-gradient(rgba(0,_0,_0,_0)_0%,_rgba(0,_0,_0,_0.15)_100%)] [opacity:0] [transition:opacity_0.4s_ease]"></div>
              </div>

              <div className="luxury-content [padding:20px_16px] [display:flex] [flex-direction:column] [gap:8px] [flex:1] [background-color:var(--bg-card)] [@media(max-width:768px)]:[padding:15px_12px]">
                <div className="luxury-brands [display:flex] [flex-wrap:wrap] [gap:6px] [margin-bottom:2px]">
                  {deal.brands.map((brand, index) => (
                    <span
                      key={index}
                      className="luxury-brand-name [font-size:11px] [font-weight:700] [color:var(--text-primary)] [text-transform:uppercase] [letter-spacing:0.5px] [padding:3px_8px] [background-color:var(--bg-secondary)] [border-radius:4px]"
                    >
                      {brand}
                    </span>
                  ))}
                </div>

                <h3 className="luxury-title [font-size:14px] [font-weight:600] [color:var(--text-secondary)] [margin:0] [line-height:1.4]">
                  {deal.title}
                </h3>

                <div className="luxury-discount [font-size:16px] [font-weight:700] [color:var(--primary-color)] [text-transform:uppercase] [letter-spacing:0.5px] [margin-top:auto] [padding-top:4px]">
                  {deal.discount}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Top Iconic Beauty Brands Section */}
      <div className="luxury-container [max-width:1440px] [margin:0_auto] [padding:0_20px] [margin-bottom:40px] [@media(max-width:768px)]:[padding:0_15px]">
        <div className="section-header [margin-bottom:24px] [text-align:left]">
          <h2 className="section-title [font-size:24px] [font-weight:700] [color:var(--text-primary)] [letter-spacing:1px] [text-transform:uppercase] [margin:0] [padding-bottom:8px] [border-bottom:3px_solid_var(--primary-color)] [display:inline-block] [@media(max-width:768px)]:[font-size:18px]">
            Medal-Worthy Beauty Brands
          </h2>
        </div>

        <div className="luxury-watches-grid [display:grid] [grid-template-columns:repeat(6,_1fr)] [gap:16px] [@media(max-width:1200px)]:[grid-template-columns:repeat(3,_1fr)] [@media(max-width:576px)]:[grid-template-columns:repeat(2,_1fr)]">
          {topBeautyBrands.map((brand) => (
            <div
              key={brand.id}
              className="luxury-watch-card [position:relative] [background-color:var(--bg-card)] [border-radius:8px] [overflow:hidden] [cursor:pointer] [transition:all_0.4s_cubic-bezier(0.4,_0,_0.2,_1)] [box-shadow:0_2px_8px_rgba(0,_0,_0,_0.08)] [height:280px] [display:flex] [flex-direction:column] hover:[transform:translateY(-6px)] hover:[box-shadow:0_10px_20px_rgba(0,_0,_0,_0.12)]"
              onClick={() => handleBrandClick(brand.query)}
            >
              <div className="watch-image-wrapper [position:relative] [width:100%] [height:190px] [overflow:hidden] [background-color:var(--bg-secondary)]">
                <img
                  src={brand.image}
                  alt={brand.brand}
                  loading="lazy"
                  decoding="async"
                  className="watch-image [width:100%] [height:100%] [object-fit:cover] [transition:transform_0.6s_cubic-bezier(0.4,_0,_0.2,_1)]"
                />
              </div>
              <div className="watch-content [padding:12px] [display:flex] [flex-direction:column] [gap:4px] [flex:1] [background-color:var(--bg-card)] [text-align:center]">
                <h4 className="watch-brand [font-size:13px] [font-weight:700] [color:var(--text-primary)] [text-transform:uppercase] [letter-spacing:0.5px] [margin:0]">
                  {brand.brand}
                </h4>
                <div className="watch-discount [font-size:12px] [font-weight:700] [color:var(--primary-color)] [text-transform:uppercase] [letter-spacing:0.5px] [margin-top:auto]">
                  {brand.discount}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default LuxuryDealsSection;
