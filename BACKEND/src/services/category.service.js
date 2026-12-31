const Category = require("../models/category.model");
const AppError = require("../utils/AppError");

const slugify = (text) =>
  text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "")
    .replace(/--+/g, "-");

const getAllCategories = async () => {
  return Category.find({ isActive: true })
    .populate("parentCategory", "name slug")
    .sort({ level: 1, name: 1 });
};

const getCategoryHierarchy = async () => {
  const topCategories = await Category.find({ parentCategory: null, isActive: true }).lean();
  const subCategories = await Category.find({ parentCategory: { $ne: null }, isActive: true }).lean();

  return topCategories.map((parent) => ({
    ...parent,
    children: subCategories.filter(
      (sub) => sub.parentCategory.toString() === parent._id.toString()
    ),
  }));
};

const getCategoryBySlug = async (slug) => {
  const category = await Category.findOne({ slug, isActive: true })
    .populate("parentCategory", "name slug");

  if (!category) {
    throw new AppError("Category not found", 404, "CATEGORY_NOT_FOUND");
  }

  const subcategories = await Category.find({ parentCategory: category._id, isActive: true });

  return {
    ...category.toObject(),
    subcategories,
  };
};

const createCategory = async ({ name, description, image, parentCategory, slug }) => {
  if (!name) {
    throw new AppError("Category name is required", 400, "MISSING_NAME");
  }

  const finalSlug = slug ? slugify(slug) : slugify(name);
  let level = 0;

  if (parentCategory) {
    const parent = await Category.findById(parentCategory);
    if (parent) {
      level = parent.level + 1;
    }
  }

  return Category.create({
    name,
    slug: finalSlug,
    description,
    image,
    parentCategory: parentCategory || null,
    level,
  });
};

const updateCategory = async (id, data) => {
  const category = await Category.findById(id);
  if (!category) {
    throw new AppError("Category not found", 404, "CATEGORY_NOT_FOUND");
  }

  if (data.name) {
    category.name = data.name;
    category.slug = data.slug ? slugify(data.slug) : slugify(data.name);
  }
  if (data.description !== undefined) category.description = data.description;
  if (data.image !== undefined) category.image = data.image;
  if (data.isActive !== undefined) category.isActive = data.isActive;

  return category.save();
};

const deleteCategory = async (id) => {
  const category = await Category.findById(id);
  if (!category) {
    throw new AppError("Category not found", 404, "CATEGORY_NOT_FOUND");
  }

  // Soft-delete to preserve relational integrity
  category.isActive = false;
  return category.save();
};

module.exports = {
  getAllCategories,
  getCategoryHierarchy,
  getCategoryBySlug,
  createCategory,
  updateCategory,
  deleteCategory,
};

