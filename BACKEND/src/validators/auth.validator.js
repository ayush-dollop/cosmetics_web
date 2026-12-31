const AppError = require("../utils/AppError");

const validateRegister = (req, res, next) => {
  const { name, email, password, phone } = req.body || {};

  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string" ||
    !name.trim() ||
    !email.trim() ||
    !password
  ) {
    return next(new AppError("Name, email and password are required", 400));
  }

  if (name.trim().length < 3 || name.trim().length > 50) {
    return next(new AppError("Name must be between 3 and 50 characters", 400));
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return next(new AppError("Please enter a valid email address", 400));
  }

  if (
    phone !== undefined &&
    phone !== "" &&
    (typeof phone !== "string" ||
      !/^(?:\+?[1-9]\d{7,14}|\d{10})$/.test(phone.replace(/[\s()-]/g, "")))
  ) {
    return next(new AppError("Please enter a valid phone number", 400));
  }

  if (
    password.length < 8 ||
    !/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)
  ) {
    return next(
      new AppError(
        "Password must be at least 8 characters and contain uppercase, lowercase and number",
        400,
      ),
    );
  }

  next();
};

const validateLogin = (req, res, next) => {
  const { identifier, email, password } = req.body || {};

  if (
    typeof (identifier || email) !== "string" ||
    typeof password !== "string" ||
    !(identifier || email).trim() ||
    !password
  ) {
    return next(new AppError("Email or phone number and password are required", 400));
  }

  next();
};

module.exports = {
  validateRegister,
  validateLogin,
};
