import { Link } from "react-router-dom";

/**
 * NotFound (404)
 * Rendered by the catch-all "*" route in App.jsx.
 */
const NotFound = () => (
  <div className="mx-auto max-w-lg px-4 py-24 text-center">
    <p className="text-6xl font-extrabold text-brand-600">404</p>
    <h1 className="mt-3 text-2xl font-bold text-slate-900">Page not found</h1>
    <p className="mt-2 text-slate-500">
      The page you are looking for does not exist or has been moved.
    </p>
    <Link to="/" className="btn-primary mt-6">
      Go home
    </Link>
  </div>
);

export default NotFound;
