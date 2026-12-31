/**
 * resolveImage
 * Converts any product image value to a full absolute URL.
 *
 *  - already absolute (https://...)  → returned as-is
 *  - relative /uploads/...            → prepended with backend origin
 *  - null / undefined / ""            → fallback placeholder
 */

const API_ORIGIN =
  (import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api").replace(
    /\/api$/,
    ""
  );

const FALLBACK =
  "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=600&h=600&fit=crop";

export const resolveImage = (image) => {
  if (!image) return FALLBACK;
  if (image.startsWith("http://") || image.startsWith("https://")) return image;
  // relative path like /uploads/filename.jpg
  return `${API_ORIGIN}${image.startsWith("/") ? "" : "/"}${image}`;
};

export const FALLBACK_IMAGE = FALLBACK;
