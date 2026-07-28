import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/axios";

/**
 * AuthContext holds the logged-in user for the WHOLE app,
 * so any component can read it without passing props down manually.
 */
const AuthContext = createContext(null);

/**
 * AuthProvider wraps the app (see main.jsx) and supplies the value.
 */
export const AuthProvider = ({ children }) => {
  // The logged-in user object, or null when nobody is logged in.
  const [user, setUser] = useState(null);

  // true while we are checking localStorage / the server on first load.
  // Without this, protected routes would flash the login page on refresh.
  const [loading, setLoading] = useState(true);

  /**
   * Runs once when the app starts.
   * If a token is stored from a previous visit, ask the server who it belongs
   * to. This keeps the session alive across page refreshes.
   */
  useEffect(() => {
    const bootstrap = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        setLoading(false);
        return;
      }

      // Show the cached user immediately so the UI does not flicker.
      const cached = localStorage.getItem("user");
      if (cached) {
        try {
          setUser(JSON.parse(cached));
        } catch {
          localStorage.removeItem("user");
        }
      }

      // Then confirm with the server that the token is still valid.
      try {
        const { data } = await api.get("/auth/me");
        setUser(data.user);
        localStorage.setItem("user", JSON.stringify(data.user));
      } catch {
        // Token expired or invalid -> log out silently.
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    bootstrap();
  }, []); // empty array = run only once

  /**
   * Save the token + user after a successful login/register.
   */
  const persistSession = (data) => {
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    setUser(data.user);
  };

  // POST /auth/login
  const login = async (credentials) => {
    const { data } = await api.post("/auth/login", credentials);
    persistSession(data);
    return data.user; // caller uses this to decide where to redirect
  };

  // POST /auth/register
  const register = async (payload) => {
    const { data } = await api.post("/auth/register", payload);
    persistSession(data);
    return data.user;
  };

  // Clear everything and forget the user.
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  // Called by the Profile page after a successful save.
  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem("user", JSON.stringify(updatedUser));
  };

  // Everything below is available to every component via useAuth().
  const value = {
    user,
    loading,
    login,
    register,
    logout,
    updateUser,
    isAuthenticated: Boolean(user),
    isStudent: user?.role === "student",
    isRecruiter: user?.role === "recruiter",
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

/**
 * Custom hook so components can just write:  const { user } = useAuth();
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside an <AuthProvider>");
  }
  return context;
};

export default AuthContext;
