import HeroBanner from "./components/HeroBanner/HeroBanner.jsx";
import ShopByCategory from "./components/ShopByCategory/ShopByCategory.jsx";
import BestSellersSection from "./components/BestSellers/BestSellersSection.jsx";
import CampaignBanner from "./components/CampaignBanner/CampaignBanner.jsx";
import NewArrivalsSection from "./components/NewArrivals/NewArrivalsSection.jsx";
import BrandStorySection from "./components/BrandStory/BrandStorySection.jsx";
import FeaturedCollectionSection from "./components/FeaturedCollection/FeaturedCollectionSection.jsx";
import CustomerReviewsSection from "./components/CustomerReviews/CustomerReviewsSection.jsx";
import NewsletterSection from "./components/Newsletter/NewsletterSection.jsx";
import StudioHighlightSection from "./components/StudioHighlight/StudioHighlightSection.jsx";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#FAF7F2] dark:bg-[#120E0D] text-[#242120] dark:text-[#FAF7F2] font-sans transition-colors">
      {/* Section 3: Hero Banner */}
      <HeroBanner />

      {/* Section 4: Shop By Category */}
      <ShopByCategory />

      {/* Studio Services, Artists & Booking Highlight */}
      <StudioHighlightSection />

      {/* Section 5: Best Sellers */}
      <BestSellersSection />

      {/* Section 6: Promotional Campaign Banner */}
      <CampaignBanner />

      {/* Section 7: New Arrivals */}
      <NewArrivalsSection />

      {/* Section 8: Brand Story */}
      <BrandStorySection />

      {/* Section 9: Featured Collection */}
      <FeaturedCollectionSection />

      {/* Section 10: Customer Reviews */}
      <CustomerReviewsSection />

      {/* Section 11: Newsletter Subscription */}
      <NewsletterSection />
    </main>
  );
}
