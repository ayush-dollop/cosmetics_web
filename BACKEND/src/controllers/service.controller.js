const Service = require("../models/service.model");
const AppError = require("../utils/AppError");
const { seedStudioDefaults } = require("../services/studioSeed.service");

const slugify = (str) =>
  String(str || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const listPublicServices = async (req, res) => {
  await seedStudioDefaults();
  const filter = { isActive: true };
  if (req.query.category) filter.category = req.query.category;

  const services = await Service.find(filter).sort({ price: 1 }).lean();
  res.status(200).json({ success: true, data: services });
};

const getServiceByIdOrSlug = async (req, res) => {
  await seedStudioDefaults();
  const param = req.params.id;
  const query = /^[0-9a-fA-F]{24}$/.test(param)
    ? { _id: param }
    : { slug: param.toLowerCase() };
  const service = await Service.findOne(query).lean();
  if (!service) throw new AppError("Makeup service not found", 404);
  res.status(200).json({ success: true, data: service });
};

const listAllServicesAdmin = async (req, res) => {
  await seedStudioDefaults();
  const services = await Service.find().sort({ createdAt: -1 }).lean();
  res.status(200).json({ success: true, data: services });
};

const createService = async (req, res) => {
  const body = req.body || {};
  const name = String(body.name || "").trim();
  if (!name || !body.category || !body.description || body.price === undefined) {
    throw new AppError("Name, category, description, and price are required", 400);
  }
  const slug = body.slug ? slugify(body.slug) : `${slugify(name)}-${Date.now().toString(36)}`;
  const service = await Service.create({
    ...body,
    name,
    slug,
    isDemo: false,
  });
  res.status(201).json({ success: true, data: service });
};

const updateService = async (req, res) => {
  const service = await Service.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { returnDocument: "after", runValidators: true },
  );
  if (!service) throw new AppError("Makeup service not found", 404);
  res.status(200).json({ success: true, data: service });
};

const deleteService = async (req, res) => {
  const service = await Service.findByIdAndUpdate(
    req.params.id,
    { $set: { isActive: false } },
    { returnDocument: "after" },
  );
  if (!service) throw new AppError("Makeup service not found", 404);
  res.status(200).json({ success: true, message: "Service deactivated", data: service });
};

module.exports = {
  listPublicServices,
  getServiceByIdOrSlug,
  listAllServicesAdmin,
  createService,
  updateService,
  deleteService,
};
