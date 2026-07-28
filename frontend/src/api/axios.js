import axios from "axios";

/**
 * One shared Axios instance for the whole app.
 * Instead of writing the full URL and the token in every component,
 * we configure it once here.
 */
const api = axios.create({
  // Read from .env, fall back to localhost so it works out of the box.
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5001/api",
  headers: { "Content-Type": "application/json" },
});

/**
 * REQUEST interceptor.
 * Runs before every request leaves the browser.
 * If we have a saved token, attach it as "Authorization: Bearer <token>".
 */
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * RESPONSE interceptor.
 * Runs on every response coming back.
 * If the server says 401 (token missing/expired), clear the stored login
 * and send the user to the login page.
 */
api.interceptors.response.use(
  (response) => response, // success: pass it straight through
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      // Avoid an endless redirect loop if we are already on /login.
      if (!window.location.pathname.startsWith("/login")) {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default api;
