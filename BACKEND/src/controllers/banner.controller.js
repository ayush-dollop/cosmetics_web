const bannerService = require("../services/banner.service");
const { recordAuditLog } = require("../services/auditLog.service");

const getActiveBanners = async (req, res) => {
  const banners = await bannerService.getActiveBanners(req.query.position);
  res.status(200).json({
    success: true,
    count: banners.length,
    data: banners,
  });
};

const getAllBanners = async (req, res) => {
  const banners = await bannerService.getAllBanners();
  res.status(200).json({
    success: true,
    count: banners.length,
    data: banners,
  });
};

const createBanner = async (req, res) => {
  const banner = await bannerService.createBanner(req.body);

  recordAuditLog({
    req,
    action: "BANNER_CREATED",
    targetType: "Banner",
    targetId: banner._id,
    targetLabel: banner.title,
    details: { position: banner.position },
  });

  res.status(201).json({
    success: true,
    message: "Banner created successfully",
    data: banner,
  });
};

const updateBanner = async (req, res) => {
  const banner = await bannerService.updateBanner(req.params.id, req.body);

  recordAuditLog({
    req,
    action: "BANNER_UPDATED",
    targetType: "Banner",
    targetId: banner._id,
    targetLabel: banner.title,
  });

  res.status(200).json({
    success: true,
    message: "Banner updated successfully",
    data: banner,
  });
};

const deleteBanner = async (req, res) => {
  const banner = await bannerService.deleteBanner(req.params.id);

  recordAuditLog({
    req,
    action: "BANNER_DELETED",
    targetType: "Banner",
    targetId: req.params.id,
    targetLabel: banner.title,
  });

  res.status(200).json({
    success: true,
    message: "Banner deleted successfully",
  });
};

module.exports = {
  getActiveBanners,
  getAllBanners,
  createBanner,
  updateBanner,
  deleteBanner,
};
