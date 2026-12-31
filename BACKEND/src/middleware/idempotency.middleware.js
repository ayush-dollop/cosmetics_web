const AppError = require("../utils/AppError");

/**
 * Production Idempotency Middleware
 * Prevents duplicate orders, duplicate payment charges, and race conditions.
 */
const idempotencyStore = new Map();

// Periodic cleanup every 10 minutes
const cleanup = setInterval(() => {
  const now = Date.now();
  for (const [key, record] of idempotencyStore.entries()) {
    if (now > record.expiresAt) {
      idempotencyStore.delete(key);
    }
  }
}, 10 * 60 * 1000);

if (cleanup.unref) {
  cleanup.unref();
}

const idempotency = ({ ttlMs = 10 * 60 * 1000 } = {}) => {
  return (req, res, next) => {
    // Only apply to mutating requests
    if (req.method !== "POST" && req.method !== "PATCH" && req.method !== "PUT") {
      return next();
    }

    const idempotencyKey =
      req.headers["idempotency-key"] ||
      req.headers["x-idempotency-key"] ||
      req.body?.idempotencyKey;

    if (!idempotencyKey) {
      // If client didn't supply key, proceed normally
      return next();
    }

    const scopedKey = `${req.user?.id || req.ip}:${idempotencyKey}`;
    const existing = idempotencyStore.get(scopedKey);

    if (existing) {
      // If request is currently being processed by another simultaneous thread
      if (existing.status === "in_flight") {
        return next(
          new AppError(
            "A request with this idempotency key is currently being processed. Please do not submit duplicates.",
            409
          )
        );
      }

      // If already resolved, replay cached completed response
      res.setHeader("X-Cache-Lookup", "HIT-IDEMPOTENT");
      return res.status(existing.statusCode).json(existing.body);
    }

    // Mark as in_flight
    idempotencyStore.set(scopedKey, {
      status: "in_flight",
      expiresAt: Date.now() + ttlMs,
    });

    // Intercept res.json to capture response
    const originalJson = res.json.bind(res);
    res.json = (body) => {
      idempotencyStore.set(scopedKey, {
        status: "completed",
        statusCode: res.statusCode,
        body,
        expiresAt: Date.now() + ttlMs,
      });
      return originalJson(body);
    };

    next();
  };
};

module.exports = idempotency;

