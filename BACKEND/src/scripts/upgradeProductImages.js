require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("../models/product.model");

const MIN_BYTES = 20000; // Filter out tiny/blurry thumbnails

const probeImage = async (url) => {
  if (!url || !url.startsWith("http")) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);
  try {
    const res = await fetch(url, { method: "GET", signal: controller.signal });
    const ct = res.headers.get("content-type") || "";
    if (!res.ok || !ct.startsWith("image/")) return null;
    const buf = await res.arrayBuffer();
    if (buf.byteLength < MIN_BYTES) return null;
    return { url, bytes: buf.byteLength };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
};

// Curated high-res cosmetics/skincare studio photos (unique fallback pool if an OBF image is < 20KB)
const HIGHRES_STUDIO_POOL = [
  "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=900&h=900&fit=crop&q=85",
  "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=900&h=900&fit=crop&q=85",
  "https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?w=900&h=900&fit=crop&q=85",
  "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=900&h=900&fit=crop&q=85",
  "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=900&h=900&fit=crop&q=85",
  "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=900&h=900&fit=crop&q=85",
  "https://images.unsplash.com/photo-1570194065650-d99fb4b8ccb0?w=900&h=900&fit=crop&q=85",
  "https://images.unsplash.com/photo-1617897903246-719242758050?w=900&h=900&fit=crop&q=85",
  "https://images.unsplash.com/photo-1612817288484-6f916006741a?w=900&h=900&fit=crop&q=85",
  "https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?w=900&h=900&fit=crop&q=85",
  "https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?w=900&h=900&fit=crop&q=85",
  "https://images.unsplash.com/photo-1596755389378-c31d21fd1273?w=900&h=900&fit=crop&q=85",
  "https://images.unsplash.com/photo-1629198688000-71f23e745b6e?w=900&h=900&fit=crop&q=85",
  "https://images.unsplash.com/photo-1631729371254-42c2892f0e6e?w=900&h=900&fit=crop&q=85",
  "https://images.unsplash.com/photo-1526947425960-945c6e72858f?w=900&h=900&fit=crop&q=85",
  "https://images.unsplash.com/photo-1580870069867-74c57ee1bb07?w=900&h=900&fit=crop&q=85",
  "https://images.unsplash.com/photo-1590439471364-192aa70c0b53?w=900&h=900&fit=crop&q=85",
  "https://images.unsplash.com/photo-1594035910387-fea47794261f?w=900&h=900&fit=crop&q=85",
  "https://images.unsplash.com/photo-1541643600914-78b084683601?w=900&h=900&fit=crop&q=85",
  "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=900&h=900&fit=crop&q=85",
  "https://images.unsplash.com/photo-1563170351-be82bc888aa4?w=900&h=900&fit=crop&q=85",
  "https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=900&h=900&fit=crop&q=85",
  "https://images.unsplash.com/photo-1515377905703-c4788e51af15?w=900&h=900&fit=crop&q=85",
  "https://images.unsplash.com/photo-1505944270255-72b8c68c6a70?w=900&h=900&fit=crop&q=85",
];

async function run() {
  await mongoose.connect(process.env.MONGO_URI);
  const products = await Product.find().lean();
  const usedImages = new Set(products.map((p) => p.image));

  let upgradedObf = 0;
  let replacedLowRes = 0;
  let studioIdx = 0;

  const batchSize = 10;
  for (let i = 0; i < products.length; i += batchSize) {
    const batch = products.slice(i, i + batchSize);
    await Promise.all(
      batch.map(async (p) => {
        const current = p.image || "";
        // 1. Try upgrading OBF .400.jpg -> .full.jpg
        if (current.includes("openbeautyfacts.org") && current.includes(".400.jpg")) {
          const fullUrl = current.replace(".400.jpg", ".full.jpg");
          const fullOk = await probeImage(fullUrl);
          if (fullOk && !usedImages.has(fullUrl)) {
            usedImages.delete(current);
            usedImages.add(fullUrl);
            await Product.updateOne({ _id: p._id }, { $set: { image: fullUrl } });
            upgradedObf++;
            return;
          }
        }

        // 2. Check if current image is high enough resolution (>= 20KB)
        const currentOk = await probeImage(current);
        if (currentOk) return;

        // 3. Replace tiny/blurry/broken image with verified unique studio photo
        while (studioIdx < HIGHRES_STUDIO_POOL.length) {
          const candidate = HIGHRES_STUDIO_POOL[studioIdx++];
          if (usedImages.has(candidate)) continue;
          const ok = await probeImage(candidate);
          if (ok) {
            usedImages.delete(current);
            usedImages.add(candidate);
            await Product.updateOne({ _id: p._id }, { $set: { image: candidate } });
            replacedLowRes++;
            return;
          }
        }
      }),
    );
  }

  const finalProducts = await Product.find().select("image").lean();
  const uniqueImages = new Set(finalProducts.map((p) => p.image));
  console.log("UPGRADED_OBF_FULL:", upgradedObf);
  console.log("REPLACED_LOWRES:", replacedLowRes);
  console.log("TOTAL_PRODUCTS:", finalProducts.length, "UNIQUE_IMAGES:", uniqueImages.size);

  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
