const Newsletter = require("../models/newsletter.model");
const { sendNewsletterWelcomeEmail } = require("../services/email.service");
const AppError = require("../utils/AppError");

const subscribe = async (req, res) => {
  const { email } = req.body;

  if (!email || typeof email !== "string" || !email.trim()) {
    throw new AppError("A valid email address is required", 400, "VALIDATION_ERROR");
  }

  const normalized = email.trim().toLowerCase();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(normalized)) {
    throw new AppError("Please provide a valid email address", 400, "VALIDATION_ERROR");
  }

  const existing = await Newsletter.findOne({ email: normalized });
  if (existing) {
    if (!existing.isActive) {
      existing.isActive = true;
      await existing.save();
    }
    return res.status(200).json({
      success: true,
      message: "You are already subscribed to our luxury beauty newsletter! Welcome back.",
      code: "ALREADY_SUBSCRIBED",
    });
  }

  await Newsletter.create({ email: normalized });

  let emailSent = false;
  try {
    await sendNewsletterWelcomeEmail({ email: normalized });
    emailSent = true;
  } catch (err) {
    console.warn("Newsletter welcome email skipped:", err.message);
  }

  return res.status(201).json({
    success: true,
    emailSent,
    message: "Thank you for subscribing! Use code FIRST10 for your 10% welcome privilege.",
    code: "SUBSCRIBED_SUCCESS",
  });
};

module.exports = {
  subscribe,
};

