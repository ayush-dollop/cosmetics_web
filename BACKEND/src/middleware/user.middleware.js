const AppError = require("../utils/AppError");

const userOnly = (req, res, next) => {
  if (req.user.role !== "user") {
    return next(new AppError("Customer access required", 403));
  }

  next();
};

module.exports = userOnly;
