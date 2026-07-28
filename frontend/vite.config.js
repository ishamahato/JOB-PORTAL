import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Vite configuration.
export default defineConfig({
  // Enables JSX + React fast refresh (instant updates while you type).
  plugins: [react()],

  server: {
    port: 5173, // dev server URL: http://localhost:5173
    open: false, // set to true if you want the browser to auto-open
  },
});
