import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import App from "./App";
import { AuthProvider } from "./context/AuthContext";
import "./index.css"; // Tailwind + our custom classes

/**
 * Entry point.
 * Finds <div id="root"> in index.html and renders the app inside it.
 *
 * Provider order matters:
 *   BrowserRouter  -> gives every child access to routing (useNavigate etc.)
 *   AuthProvider   -> gives every child access to the logged-in user.
 * AuthProvider sits inside BrowserRouter so it may use router hooks if needed.
 */
ReactDOM.createRoot(document.getElementById("root")).render(
  // StrictMode warns about unsafe patterns during development only.
  <React.StrictMode>
    {/* The "future" flags opt in early to React Router v7 behaviour.
        They also silence the upgrade warnings in the browser console. */}
    <BrowserRouter
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
