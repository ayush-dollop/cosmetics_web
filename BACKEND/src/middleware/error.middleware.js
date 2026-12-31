const errorMiddleware = (err, req, res, next) => {
  // Log internal server errors securely for debugging
  if (err.statusCode >= 500 || !err.isOperational) {
    console.error("SERVER UNHANDLED ERROR:", err);
  }

  let statusCode = err.statusCode || 500;
  let message =
    statusCode >= 500 && process.env.NODE_ENV === "production"
      ? "An unexpected internal server error occurred"
      : err.message || "Internal Server Error";
  let code = err.code || "INTERNAL_SERVER_ERROR";
  let errors = err.errors || [];

  // Multer File Upload Errors
  if (err.name === "MulterError") {
    statusCode = err.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    code = err.code === "LIMIT_FILE_SIZE" ? "FILE_LIMIT_EXCEEDED" : "INVALID_FILE_UPLOAD";
    message =
      err.code === "LIMIT_FILE_SIZE"
        ? "Uploaded file exceeds the maximum allowed size limit"
        : "Invalid file upload format or payload";
  }

  // MongoDB invalid ObjectId
  if (err.name === "CastError") {
    statusCode = 400;
    code = "INVALID_ID";
    message = `Invalid resource identifier format for '${err.path}'`;
  }

  // Mongoose Schema Validation Error
  if (err.name === "ValidationError") {
    statusCode = 400;
    code = "VALIDATION_ERROR";
    message = "Request validation failed";
    errors = Object.values(err.errors).map((error) => error.message);
  }

  // MongoDB duplicate key error (E11000)
  if (err.code === 11000) {
    statusCode = 409;
    code = "DUPLICATE_KEY";
    const field = Object.keys(err.keyValue || {})[0] || "record";
    message = `A record with this ${field} already exists`;
  }

  res.status(statusCode).json({
    success: false,
    message,
    code,
    errors,
  });
};

module.exports = errorMiddleware;
