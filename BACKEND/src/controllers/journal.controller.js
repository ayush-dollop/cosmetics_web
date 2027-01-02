const JournalArticle = require("../models/journal.model");
const AppError = require("../utils/AppError");
const { seedStudioDefaults } = require("../services/studioSeed.service");

const slugify = (str) =>
  String(str || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const listPublishedArticles = async (req, res) => {
  await seedStudioDefaults();
  const filter = { status: "published" };
  if (req.query.category) filter.category = req.query.category;

  const articles = await JournalArticle.find(filter)
    .sort({ publishedAt: -1, createdAt: -1 })
    .lean();
  res.status(200).json({ success: true, data: articles });
};

const getArticleBySlug = async (req, res) => {
  await seedStudioDefaults();
  const article = await JournalArticle.findOne({
    slug: String(req.params.slug || "").toLowerCase(),
    status: "published",
  }).lean();
  if (!article) throw new AppError("Article not found", 404);
  res.status(200).json({ success: true, data: article });
};

const listAllArticlesAdmin = async (req, res) => {
  await seedStudioDefaults();
  const articles = await JournalArticle.find().sort({ createdAt: -1 }).lean();
  res.status(200).json({ success: true, data: articles });
};

const createArticleAdmin = async (req, res) => {
  const body = req.body || {};
  const title = String(body.title || "").trim();
  if (!title || !body.excerpt || !body.content || !body.coverImage) {
    throw new AppError("Title, excerpt, content, and coverImage are required", 400);
  }
  const slug = body.slug ? slugify(body.slug) : `${slugify(title)}-${Date.now().toString(36)}`;
  const article = await JournalArticle.create({
    ...body,
    title,
    slug,
    isDemo: false,
    publishedAt: body.status === "published" ? new Date() : undefined,
  });
  res.status(201).json({ success: true, data: article });
};

const updateArticleAdmin = async (req, res) => {
  const updateData = { ...req.body };
  if (updateData.status === "published" && !updateData.publishedAt) {
    updateData.publishedAt = new Date();
  }
  const article = await JournalArticle.findByIdAndUpdate(
    req.params.id,
    { $set: updateData },
    { returnDocument: "after", runValidators: true },
  );
  if (!article) throw new AppError("Article not found", 404);
  res.status(200).json({ success: true, data: article });
};

const deleteArticleAdmin = async (req, res) => {
  const article = await JournalArticle.findByIdAndDelete(req.params.id);
  if (!article) throw new AppError("Article not found", 404);
  res.status(200).json({ success: true, message: "Article deleted" });
};

module.exports = {
  listPublishedArticles,
  getArticleBySlug,
  listAllArticlesAdmin,
  createArticleAdmin,
  updateArticleAdmin,
  deleteArticleAdmin,
};
