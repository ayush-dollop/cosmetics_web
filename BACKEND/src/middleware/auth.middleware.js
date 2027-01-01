const jwt = require("jsonwebtoken");
const User = require("../models/user.model");
const AppError = require("../utils/AppError");

const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next(new AppError("Authentication required", 401));
  }

  let decoded;
  try {
    decoded = jwt.verify(authHeader.split(" ")[1], process.env.JWT_SECRET);
  } catch {
    return next(new AppError("Invalid or expired token", 401));
  }

  if (!decoded?.id) {
    return next(new AppError("Invalid or expired token", 401));
  }

  try {
    const user = await User.findById(decoded.id)
      .select("_id name email phone phoneVerified avatar role +tokenVersion");

    if (!user || (decoded.tokenVersion ?? 0) !== user.tokenVersion) {
      return next(new AppError("Invalid or expired token", 401));
    }

    req.user = {
      id: user._id,
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone || "",
      phoneVerified: Boolean(user.phoneVerified),
      avatar: user.avatar || "",
      role: user.role,
    };

    next();
  } catch (error) {
    next(error);
  }
};

module.exports = protect;
