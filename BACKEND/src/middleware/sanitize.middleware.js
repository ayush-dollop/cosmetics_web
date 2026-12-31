/**
 * NoSQL Injection Protection Middleware
 * Recursively strips keys starting with '$' or containing '.' to block MongoDB operator injections.
 */
const cleanObject = (obj) => {
  if (!obj || typeof obj !== "object") return obj;

  if (Array.isArray(obj)) {
    return obj.map(cleanObject);
  }

  const cleaned = {};
  for (const [key, value] of Object.entries(obj)) {
    // Drop keys with prohibited MongoDB injection operators
    if (key.startsWith("$") || key.includes(".")) {
      continue;
    }
    cleaned[key] = cleanObject(value);
  }
  return cleaned;
};

const sanitize = (req, res, next) => {
  if (req.body) {
    req.body = cleanObject(req.body);
  }
  if (req.query) {
    req.query = cleanObject(req.query);
  }
  if (req.params) {
    req.params = cleanObject(req.params);
  }
  next();
};

sanitize.sanitize = sanitize;
sanitize.cleanObject = cleanObject;

module.exports = sanitize;
