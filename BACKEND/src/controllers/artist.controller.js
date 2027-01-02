const Artist = require("../models/artist.model");
const Appointment = require("../models/appointment.model");
const AppError = require("../utils/AppError");
const { seedStudioDefaults } = require("../services/studioSeed.service");

const slugify = (str) =>
  String(str || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const listPublicArtists = async (req, res) => {
  await seedStudioDefaults();
  const filter = { isActive: true, isApproved: true };
  if (req.query.serviceId) {
    filter.servicesOffered = req.query.serviceId;
  }

  const artists = await Artist.find(filter)
    .populate("servicesOffered", "name category price durationMinutes")
    .sort({ rating: -1 })
    .lean();
  res.status(200).json({ success: true, data: artists });
};

const getArtistByIdOrSlug = async (req, res) => {
  await seedStudioDefaults();
  const param = req.params.id;
  const query = /^[0-9a-fA-F]{24}$/.test(param)
    ? { _id: param }
    : { slug: param.toLowerCase() };

  const artist = await Artist.findOne(query)
    .populate("servicesOffered", "name category price durationMinutes image")
    .lean();
  if (!artist) throw new AppError("Artist not found", 404);
  res.status(200).json({ success: true, data: artist });
};

// Artist self-portal: get own profile + assigned appointments
const getMyArtistPortal = async (req, res) => {
  const artist = await Artist.findOne({ user: req.user.id || req.user._id })
    .populate("servicesOffered", "name category price durationMinutes")
    .lean();

  if (!artist) {
    return res.status(200).json({
      success: true,
      data: { artist: null, appointments: [] },
    });
  }

  const appointments = await Appointment.find({ artist: artist._id })
    .sort({ appointmentDate: 1, startTime: 1 })
    .populate("service", "name category price durationMinutes")
    .populate("customer", "name email phone")
    .lean();

  res.status(200).json({
    success: true,
    data: { artist, appointments },
  });
};

const updateMyArtistProfile = async (req, res) => {
  const allowed = {};
  const fields = [
    "bio",
    "specialty",
    "profileImage",
    "portfolioImages",
    "workingDays",
    "startHour",
    "endHour",
    "holidays",
    "serviceLocations",
  ];
  for (const field of fields) {
    if (req.body[field] !== undefined) allowed[field] = req.body[field];
  }

  const artist = await Artist.findOneAndUpdate(
    { user: req.user.id || req.user._id },
    { $set: allowed },
    { returnDocument: "after", runValidators: true },
  );
  if (!artist) throw new AppError("Artist profile not linked to this account", 404);
  res.status(200).json({ success: true, data: artist });
};

const listAllArtistsAdmin = async (req, res) => {
  await seedStudioDefaults();
  const artists = await Artist.find()
    .populate("servicesOffered", "name category")
    .populate("user", "name email role")
    .sort({ createdAt: -1 })
    .lean();
  res.status(200).json({ success: true, data: artists });
};

const createArtistAdmin = async (req, res) => {
  const body = req.body || {};
  const name = String(body.name || "").trim();
  if (!name || !body.specialty || !body.bio || !body.profileImage) {
    throw new AppError("Name, specialty, bio, and profileImage are required", 400);
  }
  const slug = body.slug ? slugify(body.slug) : `${slugify(name)}-${Date.now().toString(36)}`;
  const artist = await Artist.create({
    ...body,
    name,
    slug,
    isDemo: false,
  });
  res.status(201).json({ success: true, data: artist });
};

const updateArtistAdmin = async (req, res) => {
  const artist = await Artist.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { returnDocument: "after", runValidators: true },
  );
  if (!artist) throw new AppError("Artist not found", 404);
  res.status(200).json({ success: true, data: artist });
};

module.exports = {
  listPublicArtists,
  getArtistByIdOrSlug,
  getMyArtistPortal,
  updateMyArtistProfile,
  listAllArtistsAdmin,
  createArtistAdmin,
  updateArtistAdmin,
};
