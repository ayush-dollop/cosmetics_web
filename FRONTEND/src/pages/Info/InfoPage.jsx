import { Link } from "react-router-dom";
import { FiArrowLeft, FiShield, FiTruck, FiRefreshCw, FiMail, FiFileText } from "react-icons/fi";

const CONTENT_MAP = {
  terms: {
    eyebrow: "Atelier Legal",
    title: "Terms of Vanity & Service",
    subtitle: "Clear, transparent commitments governing your Lumina Beauté experience.",
    Icon: FiFileText,
    sections: [
      {
        heading: "1. Authentic Formulations & Pricing",
        body: "Every cosmetic, fragrance, and skincare formulation featured on Lumina Beauté is sourced directly from authorized ateliers. Prices are listed in Indian Rupees (INR) inclusive of applicable taxes.",
      },
      {
        heading: "2. Orders & Availability",
        body: "Once an order is placed, inventory is reserved exclusively for your parcel. In the rare event of a stock discrepancy, our concierge notifies you promptly with a full refund or priority restock.",
      },
      {
        heading: "3. Account Security",
        body: "You are responsible for safeguarding your account credentials. We employ 256-bit encryption and token versioning to ensure your personal and delivery information stays protected.",
      },
    ],
  },
  privacy: {
    eyebrow: "Data Protection",
    title: "Privacy Ritual",
    subtitle: "How we respect, protect, and safeguard your personal beauty profile.",
    Icon: FiShield,
    sections: [
      {
        heading: "1. Information We Collect",
        body: "We collect only the details needed to fulfill your orders and personalize your experience—such as your name, email, verified phone number, and delivery address.",
      },
      {
        heading: "2. Zero Unauthorized Sharing",
        body: "We never sell or rent client information to third-party advertisers. Courier partners receive only the shipping details required to deliver your parcel.",
      },
      {
        heading: "3. Your Controls",
        body: "You can update your profile details, change your password, or adjust saved shipping addresses anytime from your Profile & Security settings.",
      },
    ],
  },
  shipping: {
    eyebrow: "Client Concierge",
    title: "Shipping & Delivery Guidelines",
    subtitle: "Complimentary express shipping on orders above ₹1,499 across India.",
    Icon: FiTruck,
    sections: [
      {
        heading: "1. Dispatch & Transit Time",
        body: "Orders confirmed before 2:00 PM IST are dispatched the same business day in climate-protected signature gift packaging. Standard metro delivery takes 2–4 business days.",
      },
      {
        heading: "2. Shipping Fees",
        body: "Enjoy complimentary shipping on all orders of ₹1,499 or more. Orders below ₹1,499 carry a flat ₹99 insured courier fee.",
      },
      {
        heading: "3. Live Tracking",
        body: "Track every milestone—Confirmed, Shipped, and Delivered—directly inside your Vanity Orders dashboard.",
      },
    ],
  },
  returns: {
    eyebrow: "Client Concierge",
    title: "Hassle-Free Returns & Exchanges",
    subtitle: "7-day easy returns for unopened, tamper-sealed cosmetics.",
    Icon: FiRefreshCw,
    sections: [
      {
        heading: "1. 7-Day Return Window",
        body: "Delivered items may be requested for return within 7 days of delivery if unopened, unused, and in original tamper-evident packaging, or if received damaged.",
      },
      {
        heading: "2. Instant Order Cancellation",
        body: "Orders in Pending or Confirmed status can be cancelled with one click from Order Details before dispatch.",
      },
      {
        heading: "3. Refunds",
        body: "Approved returns are refunded directly to your original payment method within 5–7 business days.",
      },
    ],
  },
  contact: {
    eyebrow: "Beauty Concierge",
    title: "Client Care & Inquiries",
    subtitle: "Our beauty advisors and order specialists are here for you.",
    Icon: FiMail,
    sections: [
      {
        heading: "Live Beauty Concierge Chat",
        body: "Use the Beauty Concierge button in the bottom-right corner of any page to chat directly with our specialists regarding shade matching, skincare routines, or order updates.",
      },
      {
        heading: "Concierge Hours & Email",
        body: "Monday to Saturday, 9:30 AM – 8:00 PM IST · concierge@luminabeaute.com",
      },
      {
        heading: "Flagship Atelier",
        body: "Lumina Beauté Atelier, Linking Road, Bandra West, Mumbai 400050, India.",
      },
    ],
  },
};

export default function InfoPage({ topic = "terms" }) {
  const data = CONTENT_MAP[topic] || CONTENT_MAP.terms;
  const Icon = data.Icon;

  return (
    <main className="min-h-screen bg-[#FAF7F2] dark:bg-[#120E0D] text-[#242120] dark:text-[#FAF7F2] py-12 px-4 sm:px-6 lg:px-8 transition-colors">
      <div className="max-w-3xl mx-auto">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#3B2926]/75 dark:text-[#EDE3D8]/75 hover:text-[#D9A6A0] transition mb-8"
        >
          <FiArrowLeft className="text-sm" />
          <span>Back to Boutique</span>
        </Link>

        <div className="rounded-3xl border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] p-8 sm:p-12 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <span className="w-10 h-10 rounded-full bg-[#FAF7F2] dark:bg-[#2B221F] border border-[#EDE3D8] dark:border-[#362B27] flex items-center justify-center text-[#D9A6A0]">
              <Icon className="text-lg" />
            </span>
            <span className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#D9A6A0]">
              {data.eyebrow}
            </span>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
            {data.title}
          </h1>
          <p className="mt-2 text-sm text-[#242120]/70 dark:text-[#D6CCC2]">
            {data.subtitle}
          </p>

          <div className="mt-8 space-y-6 border-t border-[#EDE3D8] dark:border-[#362B27] pt-8">
            {data.sections.map((section) => (
              <div key={section.heading}>
                <h2 className="font-serif text-lg font-semibold text-[#3B2926] dark:text-[#FAF7F2]">
                  {section.heading}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#242120]/75 dark:text-[#D6CCC2]">
                  {section.body}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-10 pt-6 border-t border-[#EDE3D8] dark:border-[#362B27] flex flex-wrap gap-3">
            <Link
              to="/products"
              className="px-6 py-2.5 rounded-full bg-[#3B2926] dark:bg-[#D9A6A0] text-[#FAF7F2] dark:text-[#120E0D] text-xs font-bold uppercase tracking-wider hover:opacity-90 transition"
            >
              Explore Boutique
            </Link>
            <Link
              to="/orders"
              className="px-6 py-2.5 rounded-full border border-[#EDE3D8] dark:border-[#362B27] text-xs font-bold uppercase tracking-wider text-[#3B2926] dark:text-[#FAF7F2] hover:bg-[#FAF7F2] dark:hover:bg-[#2B221F] transition"
            >
              Track Orders
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
