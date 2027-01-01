const bcrypt = require("bcryptjs");
const User = require("../models/user.model");
const AppError = require("../utils/AppError");
const generateToken = require("../utils/generateToken");
const OtpChallenge = require("../models/otpChallenge.model");
const { consumeOtp, issueOtp } = require("./otp.service");

const normalizePhone = (value) => {
  if (value === undefined || value === null || value === "") return undefined;
  const compact = String(value).trim().replace(/[\s()-]/g, "");
  const normalized = /^\d{10}$/.test(compact)
    ? `+91${compact}`
    : /^\d{11,15}$/.test(compact)
      ? `+${compact}`
      : compact;
  if (!/^\+[1-9]\d{7,14}$/.test(normalized)) {
    throw new AppError("Enter a valid phone number in international format", 400);
  }
  return normalized;
};

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone || "",
  phoneVerified: Boolean(user.phoneVerified),
  avatar: user.avatar || "",
  shippingAddress: user.shippingAddress || null,
  role: user.role,
});

const authResult = (user) => ({ token: generateToken(user), user: publicUser(user) });

const registerUser = async ({ name, email, password, phone }) => {
  const normalizedEmail = email.toLowerCase().trim();
  const normalizedPhone = normalizePhone(phone);

  const existingUser = await User.findOne({
    $or: [
      { email: normalizedEmail },
      ...(normalizedPhone ? [{ phone: normalizedPhone }] : []),
    ],
  });
  if (existingUser) {
    throw new AppError(
      existingUser.email === normalizedEmail
        ? "Email already registered"
        : "Phone number already registered",
      409,
    );
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  const user = await User.create({
    name,
    email: normalizedEmail,
    phone: normalizedPhone,
    password: hashedPassword,
  });

  return authResult(user);
};

const loginUser = async ({ identifier, email, password }) => {
  const loginIdentifier = String(identifier || email || "").trim();
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(loginIdentifier);
  const normalizedIdentifier = isEmail
    ? loginIdentifier.toLowerCase()
    : normalizePhone(loginIdentifier);
  if (!normalizedIdentifier) {
    throw new AppError("Enter a valid email address or phone number", 400);
  }

  const user = await User.findOne(
    isEmail
      ? { email: normalizedIdentifier }
      : { phone: normalizedIdentifier },
  )
    .select("+password +tokenVersion");
  if (!user) throw new AppError("Invalid email or password", 401);

  const isPasswordCorrect = await bcrypt.compare(password, user.password);
  if (!isPasswordCorrect) throw new AppError("Invalid email or password", 401);

  if (!isEmail && !user.phoneVerified) {
    throw new AppError("Verify your phone number before signing in with it", 403);
  }

  return authResult(user);
};

const getCurrentUser = async (userId) => {
  const user = await User.findById(userId);
  if (!user) throw new AppError("User not found", 404);

  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone || "",
    phoneVerified: Boolean(user.phoneVerified),
    avatar: user.avatar || "",
    shippingAddress: user.shippingAddress || null,
    role: user.role,
  };
};

const logoutUser = async (userId) => {
  const user = await User.findByIdAndUpdate(
    userId,
    { $inc: { tokenVersion: 1 } },
  );
  if (!user) throw new AppError("User not found", 404);
};

/**
 * Update logged-in user's name (and optionally password).
 * Email/role changes are NOT allowed through this endpoint.
 */
const updateProfile = async (
  userId,
  { name, phone, currentPassword, newPassword },
) => {
  const user = await User.findById(userId).select("+password +tokenVersion");
  if (!user) throw new AppError("User not found", 404);
  let passwordChanged = false;

  // Update name if provided
  if (name) {
    const trimmed = name.trim();
    if (trimmed.length < 2 || trimmed.length > 50)
      throw new AppError("Name must be between 2 and 50 characters", 400);
    user.name = trimmed;
  }

  if (phone !== undefined) {
    const normalizedPhone = normalizePhone(phone);
    if (normalizedPhone !== user.phone) {
      user.phone = normalizedPhone;
      user.phoneVerified = false;
    }
  }

  // Update password only when both fields are supplied
  if (currentPassword || newPassword) {
    if (!currentPassword || !newPassword)
      throw new AppError("Both current and new password are required", 400);

    const isCorrect = await bcrypt.compare(currentPassword, user.password);
    if (!isCorrect) throw new AppError("Current password is incorrect", 401);

    if (
      newPassword.length < 8 ||
      !/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(newPassword)
    ) {
      throw new AppError(
        "New password must be at least 8 characters and contain uppercase, lowercase and number",
        400,
      );
    }

    user.password = await bcrypt.hash(newPassword, 12);
    user.tokenVersion += 1;
    passwordChanged = true;
  }

  await user.save();

  const result = {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone || "",
    phoneVerified: Boolean(user.phoneVerified),
    avatar: user.avatar || "",
    role: user.role,
  };
  if (passwordChanged) result.token = generateToken(user);

  return result;
};

const updateAvatar = async (userId, avatar) => {
  const user = await User.findByIdAndUpdate(
    userId,
    { $set: { avatar } },
    { returnDocument: "after", runValidators: true },
  );
  if (!user) throw new AppError("User not found", 404);
  return publicUser(user);
};

const requestPasswordReset = async (identifier) => {
  const value = String(identifier || "").trim();
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  const contact = isEmail ? value.toLowerCase() : normalizePhone(value);
  if (!contact) throw new AppError("Enter a valid email or phone number", 400);

  const user = await User.findOne(
    isEmail ? { email: contact } : { phone: contact, phoneVerified: true },
  );

  if (user) {
    return await issueOtp({
      user,
      contact,
      purpose: "password_reset",
      channel: isEmail ? "email" : "sms",
    });
  }
  return null;
};

const resetPassword = async ({ identifier, otp, password }) => {
  const value = String(identifier || "").trim();
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  const contact = isEmail ? value.toLowerCase() : normalizePhone(value);
  if (!contact) throw new AppError("Enter a valid email or phone number", 400);

  const user = await User.findOne(
    isEmail ? { email: contact } : { phone: contact, phoneVerified: true },
  ).select("+tokenVersion");
  if (!user) throw new AppError("Invalid or expired verification code", 400);

  if (
    typeof password !== "string" ||
    password.length < 8 ||
    !/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)
  ) {
    throw new AppError(
      "Password must be at least 8 characters and contain uppercase, lowercase and number",
      400,
    );
  }

  await consumeOtp({
    userId: user._id,
    contact,
    purpose: "password_reset",
    otp,
  });

  user.password = await bcrypt.hash(password, 12);
  user.tokenVersion += 1;
  await user.save();
  await OtpChallenge.deleteMany({ user: user._id });
};

const requestPhoneVerification = async (userId, phone) => {
  const normalizedPhone = normalizePhone(phone);
  if (!normalizedPhone) throw new AppError("A valid phone number is required", 400);
  const user = await User.findById(userId);
  if (!user) throw new AppError("User not found", 404);

  const existing = await User.findOne({
    phone: normalizedPhone,
    _id: { $ne: user._id },
  });
  if (existing) throw new AppError("Phone number is already in use", 409);

  await issueOtp({
    user,
    contact: normalizedPhone,
    purpose: "phone_verification",
    channel: "sms",
  });
};

const verifyPhone = async (userId, phone, otp) => {
  const normalizedPhone = normalizePhone(phone);
  if (!normalizedPhone) throw new AppError("A valid phone number is required", 400);
  const user = await User.findById(userId).select("+tokenVersion");
  if (!user) throw new AppError("User not found", 404);

  await consumeOtp({
    userId: user._id,
    contact: normalizedPhone,
    purpose: "phone_verification",
    otp,
  });

  user.phone = normalizedPhone;
  user.phoneVerified = true;
  await user.save();
  return publicUser(user);
};

module.exports = {
  registerUser,
  loginUser,
  getCurrentUser,
  logoutUser,
  updateProfile,
  updateAvatar,
  requestPasswordReset,
  resetPassword,
  requestPhoneVerification,
  verifyPhone,
};