/** @type {import('tailwindcss').Config} */
export default {
  // "content" tells Tailwind which files to scan for class names.
  // Any class not found here is removed from the final CSS (keeps it tiny).
  content: ["./index.html", "./src/**/*.{js,jsx}"],

  theme: {
    extend: {
      // Our brand colour, usable as bg-brand-600, text-brand-700, etc.
      colors: {
        brand: {
          50: "#eef4ff",
          100: "#d9e4ff",
          200: "#bccfff",
          300: "#8eaeff",
          400: "#5981ff",
          500: "#3355ff",
          600: "#1e33f5",
          700: "#1826dc",
          800: "#1a23b1",
          900: "#1c258b",
        },
      },
    },
  },

  plugins: [],
};
