/**
 * Production Security Headers Middleware (Zero-dependency Helmet alternative)
 * Defends against XSS, Clickjacking, MIME-sniffing, and Enforces Transport Security.
 */
const securityHeaders = (req, res, next) => {
  // Prevent clickjacking by forbidding rendering inside iframes from other origins
  res.setHeader("X-Frame-Options", "SAMEORIGIN");

  // Prevent MIME-type sniffing
  res.setHeader("X-Content-Type-Options", "nosniff");

  // Legacy XSS filter for older browsers
  res.setHeader("X-XSS-Protection", "1; mode=block");

  // Control referrer information sent in HTTP requests
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");

  // Content Security Policy (allows app scripts, styles, images)
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; img-src 'self' data: https:; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https:; connect-src 'self' https: http:;"
  );

  // Enforce HTTPS HSTS when running on secure protocols (1 year max-age)
  if (req.secure || req.headers["x-forwarded-proto"] === "https") {
    res.setHeader(
      "Strict-Transport-Security",
      "max-age=31536000; includeSubDomains; preload"
    );
  }

  // Hide technology disclosure
  res.removeHeader("X-Powered-By");

  next();
};

module.exports = securityHeaders;

