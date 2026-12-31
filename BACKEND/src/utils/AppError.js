class AppError extends Error {
  constructor(message, statusCode = 500, code = null, errors = []) {
    super(message);

    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith("4") ? "fail" : "error";
    this.code = code || this.getDefaultCode(statusCode);
    this.errors = Array.isArray(errors) ? errors : [errors];
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }

  getDefaultCode(statusCode) {
    switch (statusCode) {
      case 400:
        return "BAD_REQUEST";
      case 401:
        return "UNAUTHORIZED";
      case 403:
        return "FORBIDDEN";
      case 404:
        return "NOT_FOUND";
      case 409:
        return "CONFLICT";
      case 422:
        return "UNPROCESSABLE_ENTITY";
      case 429:
        return "RATE_LIMIT_EXCEEDED";
      default:
        return "INTERNAL_SERVER_ERROR";
    }
  }
}

module.exports = AppError;
