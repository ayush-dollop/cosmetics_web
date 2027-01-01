import { getStoredToken } from "./authStorage.js";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

export const getAssetUrl = (assetPath) => {
  if (!assetPath) return "";
  if (
    /^https?:\/\//i.test(assetPath) ||
    /^blob:/i.test(assetPath) ||
    /^data:/i.test(assetPath)
  ) {
    return assetPath;
  }
  const baseOrigin =
    typeof window !== "undefined"
      ? new URL(API_BASE_URL, window.location.origin).origin
      : new URL(API_BASE_URL).origin;
  const normalizedPath = assetPath.startsWith("/") ? assetPath : `/${assetPath}`;
  return new URL(normalizedPath, baseOrigin).toString();
};

// Get authentication headers
const getAuthHeaders = () => {
  const token = getStoredToken();

  return token
    ? { Authorization: `Bearer ${token}` }
    : {};
};

// Main API function
export const apiCall = async (endpoint, options = {}) => {
  try {
    const isFormData =
      typeof FormData !== "undefined" &&
      options.body instanceof FormData;

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,

      headers: {
        ...(isFormData
          ? {}
          : { "Content-Type": "application/json" }),

        ...getAuthHeaders(),

        ...options.headers,
      },
    });

    const text = await response.text();

    let parsedBody = null;

    try {
      parsedBody = text ? JSON.parse(text) : null;
    } catch {
      parsedBody = text || null;
    }

    if (!response.ok) {
      const message =
        parsedBody?.message ||
        parsedBody?.error ||
        (response.status === 404 && "Resource not found") ||
        (response.status === 401 && "Unauthorized access") ||
        (response.status === 403 && "Access forbidden") ||
        (response.status === 500 &&
          "Server error. Please try again later.") ||
        `HTTP error! status: ${response.status}`;

      if (
        response.status === 401 &&
        getStoredToken() &&
        endpoint !== "/auth/login"
      ) {
        window.dispatchEvent(new Event("auth-session-invalid"));
      }

      const apiError = new Error(message);
      apiError.status = response.status;
      throw apiError;
    }

    return parsedBody;
  } catch (error) {
    if (error.message === "Failed to fetch") {
      throw new Error(
        "Network error. Please check your connection.",
        { cause: error },
      );
    }

    throw error;
  }
};

// GET
export const get = (endpoint, options = {}) => {
  return apiCall(endpoint, {
    ...options,
    method: "GET",
  });
};

// POST JSON
export const post = (endpoint, data, options = {}) => {
  return apiCall(endpoint, {
    ...options,
    method: "POST",
    body: JSON.stringify(data),
  });
};

// POST FormData
export const postForm = (endpoint, formData, options = {}) => {
  return apiCall(endpoint, {
    ...options,
    method: "POST",
    body: formData,
  });
};

// PUT JSON
export const put = (endpoint, data, options = {}) => {
  return apiCall(endpoint, {
    ...options,
    method: "PUT",
    body: JSON.stringify(data),
  });
};

// PUT FormData
export const putForm = (endpoint, formData, options = {}) => {
  return apiCall(endpoint, {
    ...options,
    method: "PUT",
    body: formData,
  });
};

// PATCH JSON
export const patch = (endpoint, data = {}, options = {}) => {
  return apiCall(endpoint, {
    ...options,
    method: "PATCH",
    body: JSON.stringify(data),
  });
};

// DELETE
export const del = (endpoint, options = {}) => {
  return apiCall(endpoint, {
    ...options,
    method: "DELETE",
  });
};
