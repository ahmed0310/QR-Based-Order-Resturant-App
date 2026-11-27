/* Default: the backend on port 5000 of whatever host served this page, so the
   app also works when opened from a phone via the computer's network IP. */
const defaultApi =
  typeof window !== "undefined" ? `${window.location.protocol}//${window.location.hostname}:5000` : "http://localhost:5000";

export const API_BASE = (import.meta.env.VITE_API_BASE_URL || defaultApi).replace(/\/+$/, "");

export const APP_BASE =
  import.meta.env.VITE_APP_BASE_URL || (typeof window !== "undefined" ? window.location.origin : "http://localhost:5173");

export const apiUrl = (path) => {
  if (!path) {
    return API_BASE;
  }
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE}${normalized}`;
};
