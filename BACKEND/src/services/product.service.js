const mongoose = require("mongoose");
const Product = require("../models/product.model");
const AppError = require("../utils/AppError");

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 12;
const MAX_LIMIT = 100;
const CATEGORY_GROUPS = {
  skincare: [
    "Skincare",
    "Serum",
    "Toner",
    "Face Wash",
    "Face Cream",
    "Moisturizer",
    "Cleanser",
    "Sunscreen",
    "Eye Care",
  ],
  makeup: [
    "Makeup",
    "Blush",
    "Highlighter",
    "Bronzer",
    "Eyeshadow",
    "Foundation",
    "Setting Powder",
    "Concealer",
    "Mascara",
    "Primer",
    "Lipstick",
    "Lip Gloss",
  ],
  "lip care": ["Lip Care", "Lipstick", "Lip Gloss", "Lip Balm"],
  fragrance: ["Fragrance", "Perfume", "Body Mist"],
  "body care": ["Body Care", "Body Cream", "Body Lotion"],
  "sun care": ["Sun Care", "Sunscreen"],
};
const SORT_OPTIONS = {
  price_asc: { price: 1, _id: 1 },
  price_desc: { price: -1, _id: 1 },
  newest: { createdAt: -1, _id: 1 },
  rating: { rating: -1, _id: 1 },
};

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const parseNumber = (value, field) => {
  const parsed = Number(value);

  if (!Number.isFinite(parsed) || parsed < 0) {
    throw new AppError(`${field} must be a valid non-negative number`, 400);
  }

  return parsed;
};

const parsePositiveInteger = (value, field, maximum) => {
  if (!/^[1-9]\d*$/.test(String(value))) {
    throw new AppError(`${field} must be a positive integer`, 400);
  }

  const parsed = Number(value);

  if (maximum && parsed > maximum) {
    throw new AppError(
      `${field} must be less than or equal to ${maximum}`,
      400,
    );
  }

  return parsed;
};

const createProduct = async (productData) => {
  return await Product.create(productData);
};

const getProducts = async (queryParams) => {
  const {
    search,
    category,
    brand,
    minPrice,
    maxPrice,
    rating,
    stock,
    availability,
    sort,
    page = DEFAULT_PAGE,
    limit = DEFAULT_LIMIT,
  } = queryParams;

  const filter = {};
  const normalizedSearch = typeof search === "string" ? search.trim() : "";
  const normalizedCategory =
    typeof category === "string" ? category.trim() : "";
  const normalizedBrand = typeof brand === "string" ? brand.trim() : "";

  if (normalizedSearch) {
    const searchRegex = new RegExp(escapeRegex(normalizedSearch), "i");
    filter.$or = [
      { name: searchRegex },
      { brand: searchRegex },
      { category: searchRegex },
    ];
  }

  if (normalizedCategory) {
    const groupCategories = CATEGORY_GROUPS[normalizedCategory.toLowerCase()];
    if (groupCategories) {
      filter.category = {
        $in: groupCategories.map((cat) => new RegExp(`^${escapeRegex(cat)}$`, "i")),
      };
    } else {
      filter.category = new RegExp(`^${escapeRegex(normalizedCategory)}$`, "i");
    }
  }

  if (normalizedBrand) {
    filter.brand = new RegExp(`^${escapeRegex(normalizedBrand)}$`, "i");
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};

    if (minPrice !== undefined) {
      filter.price.$gte = parseNumber(minPrice, "minPrice");
    }

    if (maxPrice !== undefined) {
      filter.price.$lte = parseNumber(maxPrice, "maxPrice");
    }

    if (
      filter.price.$gte !== undefined &&
      filter.price.$lte !== undefined &&
      filter.price.$gte > filter.price.$lte
    ) {
      throw new AppError("minPrice cannot be greater than maxPrice", 400);
    }
  }

  if (rating !== undefined) {
    const minimumRating = parseNumber(rating, "rating");
    if (minimumRating > 5) {
      throw new AppError("rating must be between 0 and 5", 400);
    }
    filter.rating = { $gte: minimumRating };
  }

  const requestedAvailability = availability ?? stock;
  if (requestedAvailability !== undefined && requestedAvailability !== "") {
    const normalizedAvailability = String(requestedAvailability)
      .trim()
      .toLowerCase();
    if (!["in_stock", "out_of_stock"].includes(normalizedAvailability)) {
      throw new AppError("availability must be in_stock or out_of_stock", 400);
    }
    filter.stock =
      normalizedAvailability === "in_stock" ? { $gt: 0 } : { $lte: 0 };
  }

  const currentPage = parsePositiveInteger(page, "page");
  const itemsPerPage = parsePositiveInteger(limit, "limit", MAX_LIMIT);

  const skip = (currentPage - 1) * itemsPerPage;
  if (sort !== undefined && sort !== "" && !SORT_OPTIONS[sort]) {
    throw new AppError("Invalid sort option", 400);
  }

  const [products, totalItems] = await Promise.all([
    Product.find(filter)
      .select(
        "_id name brand price originalPrice category image rating stock createdAt",
      )
      .sort(SORT_OPTIONS[sort] || SORT_OPTIONS.newest)
      .skip(skip)
      .limit(itemsPerPage)
      .lean(),
    Product.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(totalItems / itemsPerPage);

  return {
    products,
    pagination: {
      page: currentPage,
      limit: itemsPerPage,
      totalItems,
      totalPages,
      hasNextPage: currentPage < totalPages,
      hasPreviousPage: currentPage > 1,
    },
  };
};

const getProductById = async (productId) => {
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    throw new AppError("Invalid product ID", 400);
  }

  const product = await Product.findById(productId)
    .select(
      "_id name brand description price originalPrice category image images rating stock createdAt updatedAt",
    )
    .lean();

  if (!product) {
    throw new AppError("Product not found", 404);
  }

  return product;
};

const updateProduct = async (productId, productData) => {
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    throw new AppError("Invalid product ID", 400);
  }

  const product = await Product.findByIdAndUpdate(productId, productData, {
    returnDocument: "after",
    runValidators: true,
  });

  if (!product) {
    throw new AppError("Product not found", 404);
  }

  return product;
};

const deleteProduct = async (productId) => {
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    throw new AppError("Invalid product ID", 400);
  }

  const product = await Product.findByIdAndDelete(productId);

  if (!product) {
    throw new AppError("Product not found", 404);
  }

  return product;
};

module.exports = {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
};
