const authService = require("../services/auth.service");
const AppError = require("../utils/AppError");
const path = require("path");
const fs = require("fs/promises");

const register = async (req, res) => {
  const result = await authService.registerUser(req.body);
  res.status(201).json({
    success: true,
    message: "User registered successfully",
    data: result,
  });
};

const login = async (req, res) => {
  const result = await authService.loginUser(req.body);
  res.status(200).json({
    success: true,
    message: "Login successful",
    data: result,
  });
};

const getCurrentUser = async (req, res) => {
  const user = await authService.getCurrentUser(req.user.id);
  res.status(200).json({
    success: true,
    data: user,
  });
};

const logout = async (req, res) => {
  await authService.logoutUser(req.user.id);
  res.status(200).json({
    success: true,
    message: "Logout successful",
  });
};

const updateProfile = async (req, res) => {
  const result = await authService.updateProfile(req.user.id, req.body);
  res.status(200).json({
    success: true,
    message: "Profile updated successfully",
    data: result,
  });
};

const updateAvatar = async (req, res) => {
  if (!req.file) throw new AppError("Profile image is required", 400);

  const fileHandle = await fs.open(req.file.path, "r");
  const signature = Buffer.alloc(12);
  try {
    await fileHandle.read(signature, 0, signature.length, 0);
  } finally {
    await fileHandle.close();
  }
  const isPng = signature.subarray(0, 8).equals(
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  );
  const isJpeg = signature[0] === 0xff && signature[1] === 0xd8 && signature[2] === 0xff;
  const isWebp =
    signature.toString("ascii", 0, 4) === "RIFF" &&
    signature.toString("ascii", 8, 12) === "WEBP";
  if (!isPng && !isJpeg && !isWebp) {
    await fs.unlink(req.file.path);
    throw new AppError("Uploaded file is not a supported image", 400);
  }

  const avatar = `/uploads/${req.file.filename}`;
  const user = await authService.updateAvatar(req.user.id, avatar);

  if (req.user.avatar?.startsWith("/uploads/")) {
    const previousPath = path.resolve(
      __dirname,
      "../uploads",
      path.basename(req.user.avatar),
    );
    try {
      await fs.unlink(previousPath);
    } catch (error) {
      if (error.code !== "ENOENT") {
        console.warn("Unable to remove previous profile image:", error.message);
      }
    }
  }

  res.status(200).json({
    success: true,
    message: "Profile image updated successfully",
    data: user,
  });
};

const requestPasswordReset = async (req, res) => {
  const result = await authService.requestPasswordReset(req.body?.identifier);
  res.status(200).json({
    success: true,
    message: "If the account exists, a verification code has been sent.",
    ...(process.env.NODE_ENV !== "production" && result?.devOtp
      ? { devOtp: result.devOtp }
      : {}),
  });
};

const resetPassword = async (req, res) => {
  await authService.resetPassword(req.body || {});
  res.status(200).json({
    success: true,
    message: "Password reset successfully. Please sign in again.",
  });
};

const requestPhoneVerification = async (req, res) => {
  await authService.requestPhoneVerification(req.user.id, req.body?.phone);
  res.status(200).json({
    success: true,
    message: "Phone verification code sent.",
  });
};

const verifyPhone = async (req, res) => {
  const user = await authService.verifyPhone(
    req.user.id,
    req.body?.phone,
    req.body?.otp,
  );
  res.status(200).json({
    success: true,
    message: "Phone number verified successfully.",
    data: user,
  });
};

module.exports = {
  register,
  login,
  getCurrentUser,
  logout,
  updateProfile,
  updateAvatar,
  requestPasswordReset,
  resetPassword,
  requestPhoneVerification,
  verifyPhone,
};

