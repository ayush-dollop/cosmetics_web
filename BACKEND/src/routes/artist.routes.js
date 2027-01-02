const express = require("express");
const artistController = require("../controllers/artist.controller");
const asyncHandler = require("../middleware/asyncHandler");
const protect = require("../middleware/auth.middleware");
const adminOnly = require("../middleware/admin.middleware");

const router = express.Router();

// Public directory
router.get("/", asyncHandler(artistController.listPublicArtists));

// Artist self-portal
router.get("/me/portal", protect, adminOnly.requireRoles("artist"), asyncHandler(artistController.getMyArtistPortal));
router.patch("/me/profile", protect, adminOnly.requireRoles("artist"), asyncHandler(artistController.updateMyArtistProfile));

// Admin management
router.get("/admin/all", protect, adminOnly.requireRoles("manager"), asyncHandler(artistController.listAllArtistsAdmin));
router.post("/", protect, adminOnly.requireRoles("manager"), asyncHandler(artistController.createArtistAdmin));
router.patch("/:id", protect, adminOnly.requireRoles("manager"), asyncHandler(artistController.updateArtistAdmin));

// Public single artist (placed after static prefixes)
router.get("/:id", asyncHandler(artistController.getArtistByIdOrSlug));

module.exports = router;
