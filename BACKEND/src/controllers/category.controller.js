const categoryService = require("../services/category.service");

const getAllCategories = async (req, res) => {
  const categories = await categoryService.getAllCategories();
  res.status(200).json({
    success: true,
    count: categories.length,
    data: categories,
  });
};

const getCategoryHierarchy = async (req, res) => {
  const tree = await categoryService.getCategoryHierarchy();
  res.status(200).json({
    success: true,
    data: tree,
  });
};

const getCategoryBySlug = async (req, res) => {
  const data = await categoryService.getCategoryBySlug(req.params.slug);
  res.status(200).json({
    success: true,
    data,
  });
};

const createCategory = async (req, res) => {
  const category = await categoryService.createCategory(req.body);
  res.status(201).json({
    success: true,
    message: "Category created successfully",
    data: category,
  });
};

const updateCategory = async (req, res) => {
  const category = await categoryService.updateCategory(req.params.id, req.body);
  res.status(200).json({
    success: true,
    message: "Category updated successfully",
    data: category,
  });
};

const deleteCategory = async (req, res) => {
  await categoryService.deleteCategory(req.params.id);
  res.status(200).json({
    success: true,
    message: "Category deactivated successfully",
  });
};

module.exports = {
  getAllCategories,
  getCategoryHierarchy,
  getCategoryBySlug,
  createCategory,
  updateCategory,
  deleteCategory,
};
