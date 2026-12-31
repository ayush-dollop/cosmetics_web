const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../../.env") });

const Product = require("../models/product.model");
const Category = require("../models/category.model");
const Review = require("../models/review.model");
const User = require("../models/user.model");

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/cosmetics_db";

const CATEGORIES_DATA = [
  {
    name: "Skincare",
    slug: "skincare",
    description: "Clinical serums, revitalizing essences, and overnight hydration rituals.",
    image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&h=600&fit=crop",
    isActive: true,
  },
  {
    name: "Makeup",
    slug: "makeup",
    description: "Weightless foundations, couture pigments, and soft radiant finishes.",
    image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&h=600&fit=crop",
    isActive: true,
  },
  {
    name: "Lip Care",
    slug: "lip-care",
    description: "Colour reviver balms, plumping glosses, and berry sleep masks.",
    image: "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=600&h=600&fit=crop",
    isActive: true,
  },
  {
    name: "Fragrance",
    slug: "fragrance",
    description: "Intoxicating eau de parfums and sensual floral mist bouquets.",
    image: "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=600&h=600&fit=crop",
    isActive: true,
  },
  {
    name: "Body Care",
    slug: "body-care",
    description: "Award-winning firming creams and ultra-nourishing lotions.",
    image: "https://images.unsplash.com/photo-1617897903246-719242758050?w=600&h=600&fit=crop",
    isActive: true,
  },
  {
    name: "Sun Care",
    slug: "sun-care",
    description: "Zero white-cast cooling gel formulas with broad spectrum SPF 50+.",
    image: "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=600&h=600&fit=crop",
    isActive: true,
  },
];

const GENUINE_REVIEWS_SEED = [
  {
    productName: "Soft Pinch Liquid Blush",
    reviewerName: "Aanya Sharma",
    reviewerAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop&crop=face",
    rating: 5,
    title: "Unmatched dewy flush that lasts all day!",
    comment:
      "A single dot of this Rare Beauty blush blends like pure silk onto bare skin or foundation. Gives that effortless, lit-from-within glow that stays put for over 10 hours.",
  },
  {
    productName: "Dior Addict Lip Glow Balm",
    reviewerName: "Priya Patel",
    reviewerAvatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&h=200&fit=crop&crop=face",
    rating: 5,
    title: "The holy grail of lip hydration",
    comment:
      "This balm responds to your body temperature to deliver the most flattering bespoke rosy tint. It feels incredibly decadent and keeps lips conditioned throughout the day.",
  },
  {
    productName: "Libre Eau De Parfum Intense",
    reviewerName: "Meera Sen",
    reviewerAvatar: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=200&h=200&fit=crop&crop=face",
    rating: 5,
    title: "A mesmerizing signature scent",
    comment:
      "The Moroccan orange blossom and lavender create a bold, sultry trail that commands compliments everywhere I go. True Parisian luxury in a stunning bottle.",
  },
  {
    productName: "Hyaluronic Acid 2% + B5 Hydration Serum",
    reviewerName: "Natasha Verma",
    reviewerAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop&crop=face",
    rating: 5,
    title: "Plump, glass skin in a matter of days",
    comment:
      "My skin barrier drank this up instantly. Zero tackiness, sinks in completely, and layers seamlessly under daytime sunscreen and nighttime moisturizers.",
  },
  {
    productName: "Nude Obsessions Eyeshadow Palette",
    reviewerName: "Riya Kapoor",
    reviewerAvatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&h=200&fit=crop&crop=face",
    rating: 5,
    title: "Ultra-pigmented buttery shades",
    comment:
      "Huda Beauty never misses with their shimmer formulas. The molten metallics are breathtaking and blend with virtually zero fallout. Perfect for day-to-night transitions.",
  },
  {
    productName: "Brazilian Bum Bum Cream with Guaraná",
    reviewerName: "Ananya Roy",
    reviewerAvatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=200&h=200&fit=crop&crop=face",
    rating: 5,
    title: "Addictive scent and deeply softening",
    comment:
      "The salted caramel and pistachio fragrance is pure joy. My skin feels intensely moisturized and noticeably firmer after just two weeks of daily use.",
  },
];

async function seedLandingPageData() {
  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(MONGO_URI);

    // 1. Seed Categories
    console.log("Seeding luxury beauty categories...");
    await Category.deleteMany({});
    await Category.insertMany(CATEGORIES_DATA);
    console.log(`Inserted ${CATEGORIES_DATA.length} categories.`);

    // 2. Fetch existing products for reviews
    const products = await Product.find({});
    console.log(`Found ${products.length} products to link reviews.`);

    // 3. Seed Reviews with individual real customer profiles
    console.log("Seeding verified customer reviews...");
    await Review.deleteMany({});
    const reviewDocs = [];

    for (const rev of GENUINE_REVIEWS_SEED) {
      const emailSlug = rev.reviewerName.toLowerCase().replace(/[^a-z0-9]+/g, ".");
      const reviewerEmail = `${emailSlug}@lumina.com`;

      let reviewerUser = await User.findOne({ email: reviewerEmail });
      if (!reviewerUser) {
        reviewerUser = await User.create({
          name: rev.reviewerName,
          email: reviewerEmail,
          avatar: rev.reviewerAvatar,
          password: "Password123!",
          role: "user",
        });
      } else {
        reviewerUser.name = rev.reviewerName;
        reviewerUser.avatar = rev.reviewerAvatar;
        await reviewerUser.save();
      }

      const matchedProduct = products.find((p) =>
        p.name.toLowerCase().includes(rev.productName.toLowerCase())
      ) || products[0];

      if (matchedProduct) {
        reviewDocs.push({
          product: matchedProduct._id,
          user: reviewerUser._id,
          rating: rev.rating,
          title: rev.title,
          comment: rev.comment,
        });
      }
    }

    if (reviewDocs.length > 0) {
      await Review.insertMany(reviewDocs);
      console.log(`Inserted ${reviewDocs.length} verified customer reviews.`);
    }

    console.log("Landing page backend data successfully seeded!");
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("Error seeding landing page data:", error);
    process.exit(1);
  }
}

seedLandingPageData();

