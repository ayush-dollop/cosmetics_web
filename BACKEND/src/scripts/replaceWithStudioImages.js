require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("../models/product.model");

const SEARCH_QUERIES = {
  skincare: [
    "skincare serum bottle",
    "facial cleanser bottle",
    "moisturizer cream jar",
    "sunscreen lotion tube",
    "cosmetic dropper bottle",
  ],
  makeup: [
    "lipstick makeup product",
    "eyeshadow palette makeup",
    "foundation bottle cosmetic",
    "blush powder compact",
    "mascara cosmetic",
  ],
  perfume: [
    "perfume bottle luxury",
    "fragrance glass bottle",
  ],
};

const fetchUnsplashPool = async (query, perPage = 30) => {
  const res = await fetch(
    `https://unsplash.com/napi/search/photos?query=${encodeURIComponent(query)}&per_page=${perPage}`,
  );
  if (!res.ok) return [];
  const json = await res.json();
  return (json.results || [])
    .filter((r) => r.urls?.raw && !r.premium && !r.plus)
    .map((r) => `${r.urls.raw.split("?")[0]}?w=800&h=800&fit=crop&q=85`);
};

const verifyUrl = async (url) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(url, { method: "HEAD", signal: controller.signal });
    const ct = res.headers.get("content-type") || "";
    return res.ok && ct.startsWith("image/");
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
};

const getBucketForCategory = (cat) => {
  const c = String(cat || "").toLowerCase();
  if (/perfume|fragrance/.test(c)) return "perfume";
  if (/serum|wash|cream|toner|sunscreen|skincare|body/.test(c)) return "skincare";
  return "makeup";
};

async function run() {
  await mongoose.connect(process.env.MONGO_URI);
  const products = await Product.find().lean();

  const pools = { skincare: [], makeup: [], perfume: [] };
  for (const [bucket, queries] of Object.entries(SEARCH_QUERIES)) {
    const results = await Promise.all(queries.map((q) => fetchUnsplashPool(q, 25)));
    pools[bucket] = [...new Set(results.flat())];
    console.log(`Fetched ${pools[bucket].length} studio candidates for ${bucket}`);
  }

  const usedImages = new Set();
  const toReplace = [];

  for (const p of products) {
    const img = p.image || "";
    if (img.includes("dummyjson.com") || img.includes("images.unsplash.com")) {
      const normalized = img.includes("images.unsplash.com")
        ? `${img.split("?")[0]}?w=800&h=800&fit=crop&q=85`
        : img;
      if (!usedImages.has(normalized)) {
        usedImages.add(normalized);
        if (normalized !== img) {
          await Product.updateOne({ _id: p._id }, { $set: { image: normalized } });
        }
        continue;
      }
    }
    toReplace.push(p);
  }

  console.log("Products to upgrade from phone/S3 photos to 800x800 studio:", toReplace.length);

  const cursors = { skincare: 0, makeup: 0, perfume: 0 };
  const allFallback = [...pools.skincare, ...pools.makeup, ...pools.perfume];
  let fallbackCursor = 0;
  let updated = 0;

  for (const p of toReplace) {
    const bucket = getBucketForCategory(p.category);
    const list = pools[bucket];
    let assigned = null;

    while (cursors[bucket] < list.length) {
      const candidate = list[cursors[bucket]++];
      if (usedImages.has(candidate)) continue;
      if (await verifyUrl(candidate)) {
        assigned = candidate;
        break;
      }
    }

    while (!assigned && fallbackCursor < allFallback.length) {
      const candidate = allFallback[fallbackCursor++];
      if (usedImages.has(candidate)) continue;
      if (await verifyUrl(candidate)) {
        assigned = candidate;
        break;
      }
    }

    if (assigned) {
      usedImages.add(assigned);
      await Product.updateOne({ _id: p._id }, { $set: { image: assigned, images: [] } });
      updated++;
    }
  }

  const finalProducts = await Product.find().select("image").lean();
  const finalUnique = new Set(finalProducts.map((p) => p.image));
  console.log("REPLACED_WITH_STUDIO:", updated);
  console.log("TOTAL_PRODUCTS:", finalProducts.length, "UNIQUE_IMAGES:", finalUnique.size);

  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
