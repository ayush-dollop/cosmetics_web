require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("../models/product.model");

const CATEGORY_MAP = {
  lipstick: "Lipstick",
  lip_liner: "Lip Care",
  foundation: "Foundation",
  blush: "Blush",
  bronzer: "Bronzer",
  eyeshadow: "Eyeshadow",
  mascara: "Mascara",
  eyeliner: "Eye Care",
  eyebrow: "Eye Care",
  nail_polish: "Makeup",
};

const TITLE_CASE = (str) =>
  String(str || "")
    .trim()
    .replace(/\s+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

const verifyImageUrl = async (url) => {
  if (!url || typeof url !== "string") return null;
  const normalized = url.startsWith("//") ? `https:${url}` : url.trim();
  if (!normalized.startsWith("http")) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(normalized, {
      method: "GET",
      signal: controller.signal,
    });
    const ct = res.headers.get("content-type") || "";
    if (res.ok && ct.startsWith("image/")) {
      return normalized;
    }
    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
};

const verifyInBatches = async (candidates, usedImages, usedNames, limitNeeded) => {
  const verified = [];
  const batchSize = 8;

  for (let i = 0; i < candidates.length && verified.length < limitNeeded; i += batchSize) {
    const slice = candidates.slice(i, i + batchSize);
    const results = await Promise.all(
      slice.map(async (item) => {
        const nameKey = item.name.toLowerCase();
        if (usedNames.has(nameKey)) return null;
        const okImg = await verifyImageUrl(item.image);
        if (!okImg || usedImages.has(okImg)) return null;
        return { ...item, image: okImg };
      }),
    );

    for (const r of results) {
      if (!r) continue;
      const nameKey = r.name.toLowerCase();
      if (usedNames.has(nameKey) || usedImages.has(r.image)) continue;
      usedNames.add(nameKey);
      usedImages.add(r.image);
      verified.push(r);
      if (verified.length >= limitNeeded) break;
    }
  }
  return verified;
};

const fetchDummyBeauty = async () => {
  const res = await fetch("https://dummyjson.com/products?limit=100");
  const json = await res.json();
  const items = (json.products || []).filter((p) =>
    ["beauty", "fragrances", "skin-care"].includes(p.category),
  );
  return items.map((p) => {
    const inrPrice = Math.max(499, Math.round((Number(p.price) || 20) * 85));
    const mrp = Math.round(inrPrice * 1.15);
    let cat = "Makeup";
    if (p.category === "fragrances") cat = "Perfume";
    else if (p.category === "skin-care") cat = "Skincare";
    else if (/mascara/i.test(p.title)) cat = "Mascara";
    else if (/eyeshadow/i.test(p.title)) cat = "Eyeshadow";
    else if (/lipstick/i.test(p.title)) cat = "Lipstick";
    else if (/powder/i.test(p.title)) cat = "Setting Powder";

    return {
      name: p.title.trim(),
      brand: (p.brand || "Lumina Atelier").trim(),
      description: p.description || `${p.title} crafted for luxury daily beauty rituals.`,
      price: inrPrice,
      originalPrice: mrp,
      category: cat,
      image: p.thumbnail || p.images?.[0],
      images: (p.images || []).slice(0, 3),
      rating: Number((p.rating || 4.6).toFixed(1)),
      stock: Math.max(12, Math.min(45, Number(p.stock) || 20)),
      variants: [],
      ingredients: "Dermatologist-tested, cruelty-free luxury cosmetic formulation.",
      usageInstructions: "Apply evenly onto clean, prepped skin or lips as part of your daily ritual.",
    };
  });
};

const fetchMakeupApiBrands = async () => {
  const brands = ["maybelline", "nyx", "loreal", "clinique", "revlon", "covergirl", "milani"];
  const responses = await Promise.allSettled(
    brands.map((b) =>
      fetch(`https://makeup-api.herokuapp.com/api/v1/products.json?brand=${b}`).then((r) =>
        r.json(),
      ),
    ),
  );

  const items = [];
  for (const r of responses) {
    if (r.status !== "fulfilled" || !Array.isArray(r.value)) continue;
    for (const p of r.value) {
      const name = String(p.name || "").replace(/\s+/g, " ").trim();
      const rawImg = p.api_featured_image || p.image_link;
      if (!name || name.length < 4 || !rawImg) continue;
      const usd = Number(p.price) || 12;
      const inrPrice = Math.max(399, Math.min(5800, Math.round(usd * 85)));
      const mrp = Math.round(inrPrice * 1.15);
      const cat = CATEGORY_MAP[p.product_type] || "Makeup";
      const colors = Array.isArray(p.product_colors)
        ? p.product_colors
            .filter((c) => c.colour_name && c.hex_value)
            .slice(0, 4)
            .map((c) => ({
              label: c.colour_name.trim(),
              shade: c.colour_name.trim(),
              colorHex: c.hex_value,
              price: inrPrice,
              stock: 15,
            }))
        : [];

      items.push({
        name,
        brand: TITLE_CASE(p.brand || "Lumina"),
        description:
          String(p.description || "")
            .replace(/<[^>]*>/g, "")
            .replace(/\s+/g, " ")
            .trim()
            .slice(0, 450) || `${name} by ${TITLE_CASE(p.brand)} — authentic high-pigment formula.`,
        price: inrPrice,
        originalPrice: mrp,
        category: cat,
        image: rawImg,
        rating: Number((p.rating ? Math.min(5, Math.max(3.8, Number(p.rating))) : 4.5).toFixed(1)),
        stock: 18 + (items.length % 25),
        variants: colors,
        ingredients: "Formulated with skin-conditioning emollients and rich mineral pigments.",
        usageInstructions: "Apply smoothly with brush or fingertips and blend seamlessly.",
      });
    }
  }
  return items;
};

const fetchOpenBeautySkincare = async () => {
  const brandQueries = [
    { tag: "cerave", cat: "Skincare", brand: "CeraVe" },
    { tag: "la-roche-posay", cat: "Sunscreen", brand: "La Roche-Posay" },
    { tag: "neutrogena", cat: "Face Wash", brand: "Neutrogena" },
    { tag: "bioderma", cat: "Toner", brand: "Bioderma" },
    { tag: "the-ordinary", cat: "Serum", brand: "The Ordinary" },
    { tag: "garnier", cat: "Skincare", brand: "Garnier" },
  ];

  const responses = await Promise.allSettled(
    brandQueries.map((q) =>
      fetch(
        `https://world.openbeautyfacts.org/api/v2/search?brands_tags=${q.tag}&page_size=12&fields=product_name,brands,image_front_url,ingredients_text&sort_by=unique_scans_n`,
      )
        .then((r) => r.json())
        .then((j) => ({ q, products: j.products || [] })),
    ),
  );

  const items = [];
  for (const r of responses) {
    if (r.status !== "fulfilled") continue;
    const { q, products } = r.value;
    for (const p of products) {
      const name = String(p.product_name || "").replace(/\s+/g, " ").trim();
      if (!name || name.length < 5 || !p.image_front_url) continue;
      let cat = q.cat;
      if (/serum|niacinamide|retinol|hyaluronic|acid/i.test(name)) cat = "Serum";
      else if (/sun|spf|uv|anthelios/i.test(name)) cat = "Sunscreen";
      else if (/cleanser|wash|gel|micellar/i.test(name)) cat = "Face Wash";
      else if (/cream|lotion|moistur|balm/i.test(name)) cat = "Face Cream";
      else if (/toner|water/i.test(name)) cat = "Toner";

      const inrPrice = 599 + ((items.length * 150) % 1800);
      items.push({
        name: name.startsWith(q.brand) ? name : `${q.brand} ${name}`,
        brand: q.brand,
        description: `Authentic ${q.brand} ${cat.toLowerCase()} formulated for daily barrier care and healthy radiance.`,
        price: inrPrice,
        originalPrice: Math.round(inrPrice * 1.15),
        category: cat,
        image: p.image_front_url,
        rating: 4.6,
        stock: 22 + (items.length % 20),
        variants: [],
        ingredients:
          String(p.ingredients_text || "").trim().slice(0, 400) ||
          "Aqua, Glycerin, Niacinamide, Ceramides, Hyaluronic Acid.",
        usageInstructions: "Apply morning and evening onto cleansed skin.",
      });
    }
  }
  return items;
};

async function run() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to MongoDB.");

  const existing = await Product.find().lean();
  console.log("Existing products:", existing.length);

  // Track unique names and images; detect any existing shared/bad images
  const imageCounts = new Map();
  for (const p of existing) {
    imageCounts.set(p.image, (imageCounts.get(p.image) || 0) + 1);
  }

  const usedNames = new Set(existing.map((p) => (p.name || "").trim().toLowerCase()));
  const usedImages = new Set();

  // Keep unique existing images; mark shared or known-mismatched Unsplash images for replacement
  const MISMATCHED_IMAGES = new Set([
    "https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=600&h=600&fit=crop",
  ]);
  const toFixImageIds = [];
  for (const p of existing) {
    const count = imageCounts.get(p.image) || 0;
    if (count > 1 || MISMATCHED_IMAGES.has(p.image) || usedImages.has(p.image)) {
      toFixImageIds.push(p);
    } else {
      usedImages.add(p.image);
    }
  }

  console.log("Existing products needing unique image replacement:", toFixImageIds.length);

  console.log("Fetching real product pools (DummyJSON, OpenBeautyFacts, MakeupAPI)...");
  const [dummyList, skincareList, makeupList] = await Promise.all([
    fetchDummyBeauty(),
    fetchOpenBeautySkincare(),
    fetchMakeupApiBrands(),
  ]);

  console.log(
    `Candidate pools -> DummyJSON: ${dummyList.length}, OpenBeautyFacts: ${skincareList.length}, MakeupAPI: ${makeupList.length}`,
  );

  // Interleave sources so catalog has balanced skincare, fragrances, and makeup
  const combined = [...dummyList, ...skincareList, ...makeupList];

  // 1. Verify enough unique images for existing products that need image replacement
  let replacementIdx = 0;
  for (const prod of toFixImageIds) {
    let assigned = null;
    while (replacementIdx < combined.length) {
      const candidate = combined[replacementIdx++];
      const okImg = await verifyImageUrl(candidate.image);
      if (okImg && !usedImages.has(okImg)) {
        assigned = okImg;
        usedImages.add(okImg);
        break;
      }
    }
    if (assigned) {
      await Product.updateOne({ _id: prod._id }, { $set: { image: assigned, images: [] } });
      console.log(`Updated unique image for existing SKU: ${prod.name}`);
    }
  }

  // 2. Add new unique products to reach 90 total products
  const targetTotal = 90;
  const neededNew = Math.max(0, targetTotal - existing.length);
  console.log(`Verifying ${neededNew} new unique real products with live images...`);

  const remainingCandidates = combined.slice(replacementIdx);
  const newVerified = await verifyInBatches(remainingCandidates, usedImages, usedNames, neededNew);

  if (newVerified.length > 0) {
    await Product.insertMany(newVerified);
  }

  const finalProducts = await Product.find().select("name brand category image").lean();
  const finalNames = new Set(finalProducts.map((p) => p.name.trim().toLowerCase()));
  const finalImages = new Set(finalProducts.map((p) => p.image.trim()));

  console.log("=== CATALOG AUDIT ===");
  console.log("TOTAL_PRODUCTS:", finalProducts.length);
  console.log("UNIQUE_NAMES:", finalNames.size);
  console.log("UNIQUE_IMAGES:", finalImages.size);

  await mongoose.disconnect();
}

run().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
