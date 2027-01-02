const AppError = require("../utils/AppError");

/**
 * High-performance sliding-window in-memory Rate Limiter
 * Zero external dependencies. Self-cleaning to prevent memory leaks.
 */
const createRateLimiter = ({
  windowMs = 15 * 60 * 1000, // 15 minutes
  max = 100, // limit each IP/user to max requests per windowMs
  message = "Too many requests from this IP, please try again later.",
}) => {
  const store = new Map();

  // Periodic garbage collection every 5 minutes
  const cleanupInterval = setInterval(() => {
    const now = Date.now();
    for (const [key, record] of store.entries()) {
      if (now > record.resetTime) {
        store.delete(key);
      }
    }
  }, 5 * 60 * 1000);

  if (cleanupInterval.unref) {
    cleanupInterval.unref();
  }

  return (req, res, next) => {
    // Determine client identifier: authenticated user ID or IP
    const clientKey = req.user?.id || req.ip || req.socket.remoteAddress || "global";
    const now = Date.now();

    let record = store.get(clientKey);

    if (!record || now > record.resetTime) {
      record = {
        count: 1,
        resetTime: now + windowMs,
      };
      store.set(clientKey, record);
    } else {
      record.count += 1;
    }

    const remaining = Math.max(0, max - record.count);
    const resetSeconds = Math.ceil((record.resetTime - now) / 1000);

    // Standard RFC RateLimit headers
    res.setHeader("X-RateLimit-Limit", max);
    res.setHeader("X-RateLimit-Remaining", remaining);
    res.setHeader("X-RateLimit-Reset", resetSeconds);

    if (record.count > max) {
      res.setHeader("Retry-After", resetSeconds);
      return next(new AppError(message, 429));
    }

    next();
  };
};

// Strict limiter for authentication & OTP endpoints (relaxed in dev for local QA)
const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === "production" ? 15 : 150,
  message: "Too many authentication attempts. Please wait 15 minutes before trying again.",
});

// General API throttling (300 req per 15 mins)
const apiLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 300,
  message: "API request rate limit exceeded. Please throttle your client requests.",
});

// Beauty Concierge chat throttling (15 messages per minute per user)
const chatLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 15,
  message: "You are sending messages too quickly. Please wait a moment before asking again.",
});

module.exports = {
  createRateLimiter,
  authLimiter,
  apiLimiter,
  chatLimiter,
};

