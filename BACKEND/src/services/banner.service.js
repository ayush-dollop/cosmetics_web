const Banner = require("../models/banner.model");
const AppError = require("../utils/AppError");

const getActiveBanners = async (position) => {
  const filter = { isActive: true };
  if (position) {
    filter.position = position;
  }
  return Banner.find(filter).sort({ order: 1, createdAt: -1 });
};

const getAllBanners = async () => {
  return Banner.find().sort({ position: 1, order: 1 });
};

const createBanner = async (data) => {
  const { title, subtitle, badge, image, link, position, order, isActive } = data;

  if (!title || !image) {
    throw new AppError("Title and image URL are required", 400, "MISSING_REQUIRED_FIELDS");
  }

  return Banner.create({
    title,
    subtitle,
    badge,
    image,
    link,
    position: position || "hero",
    order: order || 0,
    isActive: isActive !== undefined ? isActive : true,
  });
};

const updateBanner = async (id, data) => {
  const banner = await Banner.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  });

  if (!banner) {
    throw new AppError("Banner not found", 404, "BANNER_NOT_FOUND");
  }

  return banner;
};

const deleteBanner = async (id) => {
  const banner = await Banner.findByIdAndDelete(id);
  if (!banner) {
    throw new AppError("Banner not found", 404, "BANNER_NOT_FOUND");
  }
  return banner;
};

module.exports = {
  getActiveBanners,
  getAllBanners,
  createBanner,
  updateBanner,
  deleteBanner,
};

