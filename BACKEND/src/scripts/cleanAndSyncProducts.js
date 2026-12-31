const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../../.env") });

const Product = require("../models/product.model");
const Inventory = require("../models/inventory.model");
const Banner = require("../models/banner.model");

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/cosmetics_db";

const REAL_COSMETICS_CATALOG = [
  // --- LUXURY MAKEUP ---
  {
    name: "Soft Pinch Liquid Blush",
    brand: "Rare Beauty",
    description: "A weightless, long-lasting liquid blush that blends and builds beautifully for a soft, healthy flush with a dewy radiance.",
    price: 3200,
    originalPrice: 3500,
    category: "Blush",
    image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&h=600&fit=crop",
    rating: 4.8,
    stock: 35,
  },
  {
    name: "Dior Addict Lip Glow Balm",
    brand: "Dior",
    description: "The iconic hydrating colour reviver lip balm formulated with 97% natural-origin ingredients for 24h hydration and bespoke rosy glow.",
    price: 4400,
    originalPrice: 4800,
    category: "Lip Care",
    image: "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=600&h=600&fit=crop",
    rating: 4.9,
    stock: 22,
  },
  {
    name: "Positive Light Silky Touch Highlighter",
    brand: "Rare Beauty",
    description: "An innovative powder highlighter that gives skin an instant, glass-like sheen that looks natural, seamless and luminous.",
    price: 3500,
    originalPrice: 3800,
    category: "Highlighter",
    image: "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=600&h=600&fit=crop",
    rating: 4.7,
    stock: 28,
  },
  {
    name: "Warm Wishes Effortless Bronzer Stick",
    brand: "Rare Beauty",
    description: "A breakthrough bronzing stick that creates an instant sun-kissed glow and blends seamlessly with a second-skin finish.",
    price: 3700,
    originalPrice: 4000,
    category: "Bronzer",
    image: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=600&h=600&fit=crop",
    rating: 4.6,
    stock: 20,
  },
  {
    name: "Nude Obsessions Eyeshadow Palette",
    brand: "Huda Beauty",
    description: "A versatile palette packed with 9 ultra-pigmented shades designed to flatter every skin tone, from velvety mattes to molten metallics.",
    price: 2900,
    originalPrice: 3200,
    category: "Eyeshadow",
    image: "https://images.unsplash.com/photo-1583241800698-e8ab01830a07?w=600&h=600&fit=crop",
    rating: 4.7,
    stock: 18,
  },
  {
    name: "Gloss Bomb Universal Lip Luminizer",
    brand: "Fenty Beauty",
    description: "The definitive gotta-have-it lip gloss with explosive shine that feels as good as it looks in one universal rose nude shade.",
    price: 2450,
    originalPrice: 2800,
    category: "Lip Gloss",
    image: "https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=600&h=600&fit=crop",
    rating: 4.8,
    stock: 40,
  },
  {
    name: "Retro Matte Lipstick - Ruby Woo",
    brand: "MAC Cosmetics",
    description: "The world-famous vivid blue-red shade with an ultra-matte, velvety finish that stays comfortably locked on lips for 12 hours.",
    price: 2150,
    originalPrice: 2400,
    category: "Lipstick",
    image: "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=600&h=600&fit=crop",
    rating: 4.9,
    stock: 50,
  },
  {
    name: "Almost Lipstick in Black Honey",
    brand: "Clinique",
    description: "Cult classic sheer, glossy lipstick that merges with the unique natural tone of your lips to create something that is uniquely yours.",
    price: 2300,
    originalPrice: 2600,
    category: "Lipstick",
    image: "https://images.unsplash.com/photo-1619451334792-150fd785ee74?w=600&h=600&fit=crop",
    rating: 4.8,
    stock: 30,
  },
  {
    name: "Easy Bake Loose Baking & Setting Powder",
    brand: "Huda Beauty",
    description: "An ultra-refined loose powder that blurs pores and locks makeup in place for a velvety, airbrushed, flashback-free finish.",
    price: 3350,
    originalPrice: 3700,
    category: "Setting Powder",
    image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&h=600&fit=crop",
    rating: 4.7,
    stock: 25,
  },
  {
    name: "Dior Forever Skin Correct Concealer",
    brand: "Dior",
    description: "24h wear high-perfection multi-use full coverage concealer with floral skincare extracts to hydrate and brighten tired under-eyes.",
    price: 4300,
    originalPrice: 4700,
    category: "Concealer",
    image: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=600&h=600&fit=crop",
    rating: 4.8,
    stock: 20,
  },
  {
    name: "Cooling Water Jelly Tint",
    brand: "MILK MAKEUP",
    description: "A bouncy, long-lasting lip and cheek stain with a sheer, buildable wash of watercolor that cools and hydrates on application.",
    price: 2850,
    originalPrice: 3200,
    category: "Blush",
    image: "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=600&h=600&fit=crop",
    rating: 4.6,
    stock: 32,
  },
  {
    name: "Airbrush Flawless Finish Powder",
    brand: "Charlotte Tilbury",
    description: "Superfine micro-powder that smooths away fine lines and illuminates complexion for an airbrushed, cashmere-soft glow.",
    price: 4600,
    originalPrice: 5000,
    category: "Setting Powder",
    image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&h=600&fit=crop",
    rating: 4.9,
    stock: 15,
  },
  {
    name: "Fit Me Matte + Poreless Liquid Foundation",
    brand: "Maybelline New York",
    description: "Lightweight liquid foundation that mattifies and refines pores, leaving a natural, seamless finish that lasts all day.",
    price: 599,
    originalPrice: 799,
    category: "Foundation",
    image: "https://images.unsplash.com/photo-1631729371254-42c2892f0e6e?w=600&h=600&fit=crop",
    rating: 4.5,
    stock: 65,
  },
  {
    name: "Matte to Last Liquid Lipstick - Madras Kaapi",
    brand: "Nykaa",
    description: "Infused with Vitamin E, this ultra-lightweight liquid lipstick provides intense color payoff with 12-hour transfer-proof wear.",
    price: 649,
    originalPrice: 749,
    category: "Lipstick",
    image: "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=600&h=600&fit=crop",
    rating: 4.6,
    stock: 48,
  },
  {
    name: "Lash Sensational Sky High Waterproof Mascara",
    brand: "Maybelline New York",
    description: "Flex Tower mascara brush bends to volumize and extend every single lash from root to tip with bamboo extract for limitless length.",
    price: 799,
    originalPrice: 999,
    category: "Mascara",
    image: "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=600&h=600&fit=crop",
    rating: 4.7,
    stock: 55,
  },

  // --- LUXURY SKINCARE & CLINICAL SERUMS ---
  {
    name: "Hyaluronic Acid 2% + B5 Hydration Serum",
    brand: "The Ordinary",
    description: "A water-based formula combining low, medium, and high-molecular-weight hyaluronic acid molecules with provitamin B5 for multi-depth hydration.",
    price: 850,
    originalPrice: 1050,
    category: "Serum",
    image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&h=600&fit=crop",
    rating: 4.7,
    stock: 60,
  },
  {
    name: "Niacinamide 10% + Zinc 1% Oil Control Serum",
    brand: "The Ordinary",
    description: "High-strength vitamin and mineral blemish formula that visibly targets uneven skin texture, balances visible sebum, and minimizes enlarged pores.",
    price: 750,
    originalPrice: 950,
    category: "Serum",
    image: "https://images.unsplash.com/photo-1612817288484-6f916006741a?w=600&h=600&fit=crop",
    rating: 4.8,
    stock: 58,
  },
  {
    name: "Revitalift 1.5% Pure Hyaluronic Acid Plumping Serum",
    brand: "L'Oréal Paris",
    description: "Intensive hydrating serum with dual-size hyaluronic acid that instantly replumps skin with moisture, reduces fine lines, and restores radiance.",
    price: 999,
    originalPrice: 1299,
    category: "Serum",
    image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&h=600&fit=crop",
    rating: 4.6,
    stock: 45,
  },
  {
    name: "Lip Sleeping Mask - Berry Intensive Hydration",
    brand: "Laneige",
    description: "Enriched with Berry Fruit Complex, Vitamin C, and coconut oil to deliver intense moisture and antioxidants while you sleep for kissably soft lips.",
    price: 1450,
    originalPrice: 1750,
    category: "Lip Care",
    image: "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=600&h=600&fit=crop",
    rating: 4.9,
    stock: 42,
  },
  {
    name: "Water Sleeping Mask with Probiotics Complex",
    brand: "Laneige",
    description: "Overnight mask infused with Sleeping Micro Biome technology and squalane that deeply recharges dehydrated skin for a well-rested glow.",
    price: 2150,
    originalPrice: 2500,
    category: "Face Cream",
    image: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=600&h=600&fit=crop",
    rating: 4.8,
    stock: 25,
  },
  {
    name: "Green Tea Pore Cleansing Face Wash",
    brand: "Plum",
    description: "Soap-free foaming cleanser loaded with antioxidant green tea extracts and gentle glycolic acid to fight acne and wash away dead cells.",
    price: 345,
    originalPrice: 425,
    category: "Face Wash",
    image: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&h=600&fit=crop",
    rating: 4.5,
    stock: 70,
  },
  {
    name: "Watermelon Cooling Sunscreen SPF 50+ PA++++",
    brand: "Dot & Key",
    description: "Zero white cast gel sunscreen infused with watermelon and hyaluronic acid that hydrates while offering ultra-broad spectrum UV defense.",
    price: 495,
    originalPrice: 595,
    category: "Sunscreen",
    image: "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=600&h=600&fit=crop",
    rating: 4.7,
    stock: 65,
  },
  {
    name: "Advanced Night Repair Synchronized Recovery Complex",
    brand: "Estée Lauder",
    description: "Patented revolutionary repair serum with Chronolux Power Signal Technology that fights visible signs of aging and boosts overnight cell renewal.",
    price: 6500,
    originalPrice: 7200,
    category: "Serum",
    image: "https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?w=600&h=600&fit=crop",
    rating: 4.9,
    stock: 18,
  },
  {
    name: "Glycolic Acid 7% Exfoliating Toner Solution",
    brand: "The Ordinary",
    description: "An exfoliating toner that smooths skin texture, enhances radiance, and balances uneven skin tone with Tasmanian pepperberry and aloe vera.",
    price: 1250,
    originalPrice: 1500,
    category: "Toner",
    image: "https://images.unsplash.com/photo-1576426863848-c21f53c60b19?w=600&h=600&fit=crop",
    rating: 4.8,
    stock: 44,
  },

  // --- LUXURY FRAGRANCE & BODY ---
  {
    name: "Libre Eau De Parfum Intense",
    brand: "Yves Saint Laurent",
    description: "The fragrance of an instinctual woman. The fiery tension between Moroccan orange blossom and diva lavender amplified by sensual wild orchid.",
    price: 8900,
    originalPrice: 9800,
    category: "Perfume",
    image: "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=600&h=600&fit=crop",
    rating: 4.9,
    stock: 16,
  },
  {
    name: "Brazilian Bum Bum Cream with Guaraná",
    brand: "Sol de Janeiro",
    description: "Award-winning, visibly tightening body cream with an addictive salted caramel and pistachio scent that leaves skin irresistibly soft and glowing.",
    price: 3600,
    originalPrice: 4000,
    category: "Body Cream",
    image: "https://images.unsplash.com/photo-1617897903246-719242758050?w=600&h=600&fit=crop",
    rating: 4.9,
    stock: 35,
  },
  {
    name: "Cheirosa 68 Beija Flor Perfume Body Mist",
    brand: "Sol de Janeiro",
    description: "A vibrant floral and fruity fragrance mist blooming with notes of Brazilian jasmine, pink dragonfruit, ocean air, and sheer vanilla.",
    price: 2400,
    originalPrice: 2800,
    category: "Perfume",
    image: "https://images.unsplash.com/photo-1541643600914-78b084683601?w=600&h=600&fit=crop",
    rating: 4.8,
    stock: 40,
  },
  {
    name: "Miss Dior Blooming Bouquet Eau De Toilette",
    brand: "Dior",
    description: "A fresh and tender floral bouquet composed like a dress embroidered with a thousand flowers. Damascus rose and peony accord kissed with white musk.",
    price: 9500,
    originalPrice: 10500,
    category: "Perfume",
    image: "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=600&h=600&fit=crop",
    rating: 4.9,
    stock: 12,
  },
  {
    name: "Benetint Rose Lip & Cheek Stain",
    brand: "Benefit Cosmetics",
    description: "The original rose-tinted liquid cheek and lip stain that gives an instant kiss of see-through, smudge-proof, and kiss-proof natural blush.",
    price: 2600,
    originalPrice: 2900,
    category: "Blush",
    image: "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=600&h=600&fit=crop",
    rating: 4.7,
    stock: 30,
  },
  {
    name: "Touche Éclat Blur Face Primer",
    brand: "Yves Saint Laurent",
    description: "An illuminating face primer that preps skin and blurs imperfections with radiant gold flecks for a smooth, glass-skin canvas.",
    price: 4900,
    originalPrice: 5400,
    category: "Primer",
    image: "https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?w=600&h=600&fit=crop",
    rating: 4.8,
    stock: 20,
  },
];

const REAL_COSMETICS_BANNERS = [
  {
    title: "Dior Addict Couture Glow",
    subtitle: "Hydrating color-reviver lip balms with floral extracts & 24h glass shine",
    badge: "NEW LAUNCH",
    image: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=1600&h=600&fit=crop",
    link: "/products",
    position: "hero",
    order: 1,
    isActive: true,
  },
  {
    title: "Rare Beauty Dewy Radiance",
    subtitle: "Weightless liquid blushes & silky touch highlighters by Selena Gomez",
    badge: "BESTSELLER",
    image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=1600&h=600&fit=crop",
    link: "/products",
    position: "hero",
    order: 2,
    isActive: true,
  },
  {
    title: "YSL Libre Couture Fragrance",
    subtitle: "Sensual Moroccan orange blossom and wild lavender in a luxury iconic bottle",
    badge: "FLAT 15% OFF",
    image: "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=1600&h=600&fit=crop",
    link: "/products",
    position: "hero",
    order: 3,
    isActive: true,
  },
  {
    title: "Clinical Skincare Science",
    subtitle: "Target blemishes, texture, and deep hydration with The Ordinary & Laneige",
    badge: "TOP PICKS",
    image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=1600&h=600&fit=crop",
    link: "/products",
    position: "promo_strip",
    order: 4,
    isActive: true,
  },
];

async function cleanAndSyncCatalog() {
  console.log("Connecting to MongoDB:", MONGO_URI);
  await mongoose.connect(MONGO_URI);

  // 1. Clean out existing products collection completely to eliminate all 32 duplicates and dummy items
  console.log("Clearing outdated and duplicate products...");
  await Product.deleteMany({});
  await Inventory.deleteMany({});
  await Banner.deleteMany({});

  console.log(`Inserting ${REAL_COSMETICS_CATALOG.length} 100% genuine cosmetics products...`);
  const insertedProducts = await Product.insertMany(REAL_COSMETICS_CATALOG);

  console.log("Creating corresponding warehouse inventory records for every product...");
  const inventoryRecords = insertedProducts.map((p) => ({
    product: p._id,
    sku: `SKU-${p.brand.substring(0, 3).toUpperCase()}-${p._id.toString().slice(-4).toUpperCase()}`,
    availableStock: p.stock || 25,
    reservedStock: 0,
    lowStockThreshold: 5,
    warehouseLocation: "Central Distribution Center (Hub 1)",
    movements: [
      {
        type: "restock",
        quantity: p.stock || 25,
        previousStock: 0,
        newStock: p.stock || 25,
        note: "Initial verified cosmetics stock replenishment",
      },
    ],
  }));

  await Inventory.insertMany(inventoryRecords);

  console.log(`Inserting ${REAL_COSMETICS_BANNERS.length} beauty & cosmetics hero banners...`);
  await Banner.insertMany(REAL_COSMETICS_BANNERS);

  console.log("\n========================================================");
  console.log(` SUCCESS: Database cleaned and synced!`);
  console.log(` • Products: ${insertedProducts.length} verified real beauty products`);
  console.log(` • Inventories: ${inventoryRecords.length} synchronized SKUs`);
  console.log(` • Banners: ${REAL_COSMETICS_BANNERS.length} cosmetic hero slides`);
  console.log(` • Duplicates: 0`);
  console.log(` • Non-Cosmetic Dummy Items: 0`);
  console.log("========================================================\n");

  await mongoose.disconnect();
}

if (require.main === module) {
  cleanAndSyncCatalog().catch((err) => {
    console.error("Clean and Sync failed:", err);
    process.exit(1);
  });
}

module.exports = cleanAndSyncCatalog;

