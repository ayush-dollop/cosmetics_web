const path = require("path");
const express = require("express");
const cors = require("cors");
const adminRoutes = require("./routes/admin.routes");
const productRoutes = require("./routes/product.routes");
const orderRoutes = require("./routes/order.routes");
const testRoutes = require("./routes/test.routes");
const authRoutes = require("./routes/auth.routes");
const cartRoutes = require("./routes/cart.routes");
const chatRoutes = require("./routes/chat.routes");
// TODO: Uncomment when integrating payment gateway:
// const paymentRoutes = require("./routes/payment.routes");
const reviewRoutes = require("./routes/review.routes");
const categoryRoutes = require("./routes/category.routes");
const couponRoutes = require("./routes/coupon.routes");
const inventoryRoutes = require("./routes/inventory.routes");
const notificationRoutes = require("./routes/notification.routes");
const reportRoutes = require("./routes/report.routes");
const bannerRoutes = require("./routes/banner.routes");
const auditLogRoutes = require("./routes/auditLog.routes");
const newsletterRoutes = require("./routes/newsletter.routes");
const serviceRoutes = require("./routes/service.routes");
const artistRoutes = require("./routes/artist.routes");
const appointmentRoutes = require("./routes/appointment.routes");
const journalRoutes = require("./routes/journal.routes");

const errorMiddleware = require("./middleware/error.middleware");
const { apiLimiter } = require("./middleware/rateLimiter.middleware");
const sanitize = require("./middleware/sanitize.middleware");
const securityHeaders = require("./middleware/securityHeaders.middleware");

const app = express();

// Production Security Headers (XSS, Clickjacking, MIME-sniffing, HSTS)
app.use(securityHeaders);

const defaultAllowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:3000",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:5174",
];

const envAllowedOrigins = (process.env.ALLOWED_ORIGINS || "")
  .split(",")
  .map((value) => value.trim())
  .filter(Boolean);

const allowedOrigins = [...new Set([...defaultAllowedOrigins, ...envAllowedOrigins])];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) return callback(null, true);
      callback(new Error(`CORS: origin ${origin} not allowed`));
    },
    credentials: true,
  })
);

app.use(express.json());

// Security: NoSQL injection & query sanitation
app.use(sanitize);

// Serve uploaded images publicly
app.use("/uploads", express.static(path.resolve(__dirname, "uploads")));

// General API Rate Limiter
app.use("/api", apiLimiter);

// ----------------------------------------------------
// Versioned Routes (/api/v1/*) & Backward-Compatible (/api/*)
// ----------------------------------------------------
const mountRoutes = (prefix) => {
  app.use(`${prefix}/auth`, authRoutes);
  app.use(`${prefix}/products`, productRoutes);
  app.use(`${prefix}/orders`, orderRoutes);
  app.use(`${prefix}/admin`, adminRoutes);
  app.use(`${prefix}/chat`, chatRoutes);
  app.use(`${prefix}/cart`, cartRoutes);
  // TODO: Uncomment when integrating payment gateway:
  // app.use(`${prefix}/payments`, paymentRoutes);
  app.use(`${prefix}/reviews`, reviewRoutes);
  app.use(`${prefix}/categories`, categoryRoutes);
  app.use(`${prefix}/coupons`, couponRoutes);
  app.use(`${prefix}/inventory`, inventoryRoutes);
  app.use(`${prefix}/notifications`, notificationRoutes);
  app.use(`${prefix}/reports`, reportRoutes);
  app.use(`${prefix}/banners`, bannerRoutes);
  app.use(`${prefix}/audit-logs`, auditLogRoutes);
  app.use(`${prefix}/newsletter`, newsletterRoutes);
  app.use(`${prefix}/services`, serviceRoutes);
  app.use(`${prefix}/artists`, artistRoutes);
  app.use(`${prefix}/appointments`, appointmentRoutes);
  app.use(`${prefix}/journal`, journalRoutes);
  app.use(`${prefix}/test`, testRoutes);
};

// Mount v1 API
mountRoutes("/api/v1");

// Backward compatibility with legacy /api/* calls
mountRoutes("/api");

// Centralized error middleware (must be last)
app.use(errorMiddleware);

module.exports = app;
