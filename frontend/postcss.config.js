// PostCSS runs Tailwind and then Autoprefixer over our CSS during the build.
export default {
  plugins: {
    tailwindcss: {}, // turns @tailwind directives into real CSS
    autoprefixer: {}, // adds -webkit- / -moz- prefixes where needed
  },
};
