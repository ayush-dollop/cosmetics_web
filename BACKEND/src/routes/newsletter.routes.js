const express = require("express");
const newsletterController = require("../controllers/newsletter.controller");
const asyncHandler = require("../middleware/asyncHandler");

const router = express.Router();

router.post("/subscribe", asyncHandler(newsletterController.subscribe));

module.exports = router;

