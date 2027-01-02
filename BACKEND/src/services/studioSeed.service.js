const Service = require("../models/service.model");
const Artist = require("../models/artist.model");
const JournalArticle = require("../models/journal.model");

const SAMPLE_SERVICES = [
  {
    name: "Royal Bridal Couture Makeup",
    slug: "royal-bridal-couture-makeup",
    category: "Bridal Makeup",
    description:
      "Full-day HD bridal artistry with skin prep, luxury waterproof layering, custom lash styling, and dupatta/jewellery setting.",
    image:
      "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=900&h=1100&fit=crop",
    price: 18500,
    durationMinutes: 180,
    bufferMinutes: 30,
    inclusions: [
      "Luxury skin barrier prep & hydration ritual",
      "Airbrush / HD long-wear complexion finish",
      "Custom lash application & lip couture kit",
      "Draping & veil/jewellery pinning",
    ],
    locationsAllowed: ["studio", "home"],
    isDemo: true,
  },
  {
    name: "Engagement & Cocktail Glam",
    slug: "engagement-cocktail-glam",
    category: "Engagement Makeup",
    description:
      "Luminous soft-glam or statement evening eyes tailored to candlelit and flash-photography celebrations.",
    image:
      "https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=900&h=1100&fit=crop",
    price: 9500,
    durationMinutes: 120,
    bufferMinutes: 30,
    inclusions: [
      "Illuminating primer & radiant base",
      "Smoked shimmer or winged liner eye look",
      "Hair styling & touch-up blotter",
    ],
    locationsAllowed: ["studio", "home"],
    isDemo: true,
  },
  {
    name: "Signature Party & Red Carpet",
    slug: "signature-party-red-carpet",
    category: "Party Makeup",
    description:
      "Effortless velvet skin, sculpted cheekbones, and long-lasting lip tint for galas, birthdays, and festive evenings.",
    image:
      "https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?w=900&h=1100&fit=crop",
    price: 4500,
    durationMinutes: 90,
    bufferMinutes: 30,
    inclusions: [
      "Glass-skin prep & lightweight foundation",
      "Faux-mink accent lashes",
      "12-hour setting mist lock",
    ],
    locationsAllowed: ["studio", "home"],
    isDemo: true,
  },
  {
    name: "Reception Evening Couture",
    slug: "reception-evening-couture",
    category: "Reception Makeup",
    description:
      "High-drama editorial shimmer and sculpted contour built for late-night reception lights and 4K video.",
    image:
      "https://images.unsplash.com/photo-1526045478516-99145907023c?w=900&h=1100&fit=crop",
    price: 12500,
    durationMinutes: 150,
    bufferMinutes: 30,
    inclusions: [
      "Waterproof 4K camera-ready base",
      "Custom metallic / velvet eye sculpting",
      "Hairstyling & touch-up lip sample",
    ],
    locationsAllowed: ["studio", "home"],
    isDemo: true,
  },
  {
    name: "Editorial Photoshoot Artistry",
    slug: "editorial-photoshoot-artistry",
    category: "Photoshoot Makeup",
    description:
      "Camera-calibrated matte or dewy finish designed for studio strobes, lookbooks, and maternity/portfolio shoots.",
    image:
      "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=900&h=1100&fit=crop",
    price: 6500,
    durationMinutes: 90,
    bufferMinutes: 30,
    inclusions: [
      "Zero-flashback HD mineral finish",
      "Precision highlight & editorial contour",
    ],
    locationsAllowed: ["studio", "home"],
    isDemo: true,
  },
  {
    name: "Flawless HD Studio Makeup",
    slug: "flawless-hd-studio-makeup",
    category: "HD Makeup",
    description:
      "Micro-diffused HD complexion layering that looks like real skin in person and ultra-crisp under high-definition lenses.",
    image:
      "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=900&h=1100&fit=crop",
    price: 5500,
    durationMinutes: 90,
    bufferMinutes: 30,
    inclusions: [
      "Color correction & pore-blurring prep",
      "HD micro-pigment foundation",
      "Soft satin lip & cheek drape",
    ],
    locationsAllowed: ["studio"],
    isDemo: true,
  },
  {
    name: "Personal 1-on-1 Makeup Lesson",
    slug: "personal-makeup-lesson",
    category: "Personal Makeup Session",
    description:
      "Hands-on private lesson tailored to your face structure, skin undertone, and everyday 10-minute luxury routine.",
    image:
      "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=900&h=1100&fit=crop",
    price: 3800,
    durationMinutes: 90,
    bufferMinutes: 15,
    inclusions: [
      "Undertone & shade-matching audit",
      "Brush technique & blending mastery",
      "Personalized product routine card",
    ],
    locationsAllowed: ["studio"],
    isDemo: true,
  },
  {
    name: "Bespoke Bridal & Skin Consultation",
    slug: "bespoke-bridal-skin-consultation",
    category: "Makeup Consultation",
    description:
      "30-minute studio or preview consultation to plan your wedding palette, skincare prep timeline, and shade trial.",
    image:
      "https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=900&h=1100&fit=crop",
    price: 1200,
    durationMinutes: 45,
    bufferMinutes: 15,
    inclusions: [
      "Skin barrier & undertone analysis",
      "Lookbook mood-board planning",
      "Fee adjustable against Bridal booking",
    ],
    locationsAllowed: ["studio"],
    isDemo: true,
  },
];

const SAMPLE_ARTISTS = [
  {
    name: "Aanya Kapoor (Sample Artist)",
    slug: "aanya-kapoor-sample",
    specialty: "Bridal & Reception Couture",
    experienceYears: 7,
    bio: "Sample portfolio profile — specializes in luminous skin-first bridal artistry and classic smoky eyes for Indian weddings.",
    profileImage:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=700&h=850&fit=crop",
    portfolioImages: [
      "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=700&h=700&fit=crop",
      "https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=700&h=700&fit=crop",
    ],
    serviceLocations: ["studio", "home"],
    workingDays: [1, 2, 3, 4, 5, 6],
    startHour: "10:00",
    endHour: "19:00",
    rating: 4.9,
    reviewCount: 42,
    isDemo: true,
  },
  {
    name: "Meera Nair (Sample Artist)",
    slug: "meera-nair-sample",
    specialty: "HD Editorial & Glass Skin",
    experienceYears: 5,
    bio: "Sample portfolio profile — known for weightless HD editorial finishes, clean botanical skin prep, and studio lookbooks.",
    profileImage:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=700&h=850&fit=crop",
    portfolioImages: [
      "https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?w=700&h=700&fit=crop",
      "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=700&h=700&fit=crop",
    ],
    serviceLocations: ["studio", "home"],
    workingDays: [0, 2, 3, 4, 5, 6],
    startHour: "10:00",
    endHour: "19:00",
    rating: 4.8,
    reviewCount: 31,
    isDemo: true,
  },
  {
    name: "Zoya Siddiqui (Sample Artist)",
    slug: "zoya-siddiqui-sample",
    specialty: "Party Glam & Personal Lessons",
    experienceYears: 4,
    bio: "Sample portfolio profile — focuses on modern soft-glam transformations, undertone education, and beginner-friendly lessons.",
    profileImage:
      "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=700&h=850&fit=crop",
    portfolioImages: [
      "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=700&h=700&fit=crop",
    ],
    serviceLocations: ["studio"],
    workingDays: [1, 2, 3, 4, 5, 6],
    startHour: "11:00",
    endHour: "20:00",
    rating: 4.9,
    reviewCount: 24,
    isDemo: true,
  },
];

const SAMPLE_JOURNAL = [
  {
    title: "The 14-Day Bridal Skin Barrier Ritual Before Your Big Day",
    slug: "14-day-bridal-skin-barrier-ritual",
    category: "Bridal Looks",
    excerpt:
      "Why makeup sits best on hydrated, calm skin — and the exact niacinamide + hyaluronic layering schedule our artists swear by.",
    content:
      "Radiant bridal makeup begins two weeks before the wedding, not on the morning of the ceremony. Focus on gentle pH-balanced cleansing, hyaluronic acid layering on damp skin, and daily broad-spectrum SPF 50+ to prevent dehydration lines and flash-photography dullness.\n\nAvoid introducing harsh new exfoliating acids within 7 days of your event. Instead, lock in moisture overnight with peptide-rich recovery serums so foundation melts seamlessly like second skin.",
    coverImage:
      "https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=1100&h=750&fit=crop",
    authorName: "Lumina Editorial Desk",
    readTimeMinutes: 4,
    tags: ["Bridal", "Skincare Prep", "Hydration"],
    status: "published",
    isDemo: true,
  },
  {
    title: "Warm, Cool or Neutral? How to Find Your True Lip & Foundation Undertone",
    slug: "find-your-true-lip-foundation-undertone",
    category: "Product Guides",
    excerpt:
      "Decode vein tones, jewellery harmony, and studio lighting tests so your lipstick and base never oxidize or look ashy.",
    content:
      "Selecting the right shade is all about undertone rather than surface depth alone. Warm undertones glow in terracotta, peach, and golden-olive bases; cool undertones come alive in berry, rosewood, and blue-red lipsticks; neutral undertones can wear balanced dusty-rose and soft mauve shades effortlessly.\n\nAlways swatch along your jawline in natural daylight and let the formula settle for 5 minutes before choosing.",
    coverImage:
      "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=1100&h=750&fit=crop",
    authorName: "Lumina Artistry Lab",
    readTimeMinutes: 3,
    tags: ["Lipstick", "Undertone", "Shade Guide"],
    status: "published",
    isDemo: true,
  },
  {
    title: "HD vs. Soft Glam: Choosing the Right Finish for Flash & Daylight Events",
    slug: "hd-vs-soft-glam-lighting-guide",
    category: "Makeup Tutorials",
    excerpt:
      "Understand how camera sensors read shimmer, setting powder, and SPF so every portrait looks editorial and timeless.",
    content:
      "Outdoor daytime ceremonies reward sheer, skin-like hydration and cream blushes, while evening receptions under warm chandeliers and flash photography call for strategic matte control in the T-zone and micro-milled setting powders without silica flashback.\n\nBook a studio consultation to preview both finishes under calibrated warm and cool lighting.",
    coverImage:
      "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=1100&h=750&fit=crop",
    authorName: "Lumina Editorial Desk",
    readTimeMinutes: 5,
    tags: ["HD Makeup", "Photography", "Tutorial"],
    status: "published",
    isDemo: true,
  },
];

let seeded = false;
const seedStudioDefaults = async () => {
  if (seeded) return;
  seeded = true;
  try {
    const serviceCount = await Service.countDocuments();
    let services = [];
    if (serviceCount === 0) {
      services = await Service.insertMany(SAMPLE_SERVICES);
    } else {
      services = await Service.find({ isActive: true }).select("_id").lean();
    }

    const artistCount = await Artist.countDocuments();
    if (artistCount === 0) {
      const allServiceIds = services.map((s) => s._id);
      await Artist.insertMany(
        SAMPLE_ARTISTS.map((artist) => ({
          ...artist,
          servicesOffered: allServiceIds,
        })),
      );
    }

    const journalCount = await JournalArticle.countDocuments();
    if (journalCount === 0) {
      await JournalArticle.insertMany(SAMPLE_JOURNAL);
    }
  } catch (err) {
    seeded = false;
    console.warn("Studio default seed notice:", err.message);
  }
};

module.exports = { seedStudioDefaults };
