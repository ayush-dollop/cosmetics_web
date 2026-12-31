const express = require("express");
const authController = require("../controllers/auth.controller");
const asyncHandler = require("../middleware/asyncHandler");
const { validateRegister, validateLogin } = require("../validators/auth.validator");
const protect = require("../middleware/auth.middleware");
const upload = require("../middleware/upload.middleware");
const { authLimiter } = require("../middleware/rateLimiter.middleware");

const router = express.Router();

router.post("/register", authLimiter, validateRegister, asyncHandler(authController.register));
router.post("/login", authLimiter, validateLogin, asyncHandler(authController.login));
router.post(
  "/password/otp",
  authLimiter,
  asyncHandler(authController.requestPasswordReset),
);
router.post(
  "/password/reset",
  authLimiter,
  asyncHandler(authController.resetPassword),
);
router.post(
  "/phone/otp",
  protect,
  asyncHandler(authController.requestPhoneVerification),
);
router.post(
  "/phone/verify",
  protect,
  asyncHandler(authController.verifyPhone),
);

router.get("/me", protect, asyncHandler(authController.getCurrentUser));
router.post("/logout", protect, asyncHandler(authController.logout));
router.patch("/me", protect, asyncHandler(authController.updateProfile));
router.post(
  "/me/avatar",
  protect,
  upload.avatar.single("avatar"),
  asyncHandler(authController.updateAvatar),
);

module.exports = router;
