/**
 * Footer
 * A plain bar at the bottom of every page.
 */
const Footer = () => {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-6 text-center text-sm text-slate-500">
        {/* new Date().getFullYear() keeps the year up to date automatically */}
        © {new Date().getFullYear()} JobPortal — Built with the MERN stack.
      </div>
    </footer>
  );
};

export default Footer;
