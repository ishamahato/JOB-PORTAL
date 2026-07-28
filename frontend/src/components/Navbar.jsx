import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/**
 * Navbar
 * The top bar shown on every page.
 * The links change depending on who is logged in:
 *   - nobody     -> Login / Register
 *   - student    -> Jobs, Applied Jobs, Profile
 *   - recruiter  -> My Jobs, Post Job, Profile
 */
const Navbar = () => {
  const { user, isAuthenticated, isStudent, isRecruiter, logout } = useAuth();
  const navigate = useNavigate();

  // Controls the hamburger menu on small screens.
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout(); // clear context + localStorage
    setOpen(false);
    navigate("/login"); // send them to the login page
  };

  // NavLink gives us an "isActive" flag so we can highlight the current page.
  const linkClass = ({ isActive }) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive ? "bg-brand-50 text-brand-700" : "text-slate-600 hover:bg-slate-100"
    }`;

  // The links every logged-in role sees, built once and reused
  // for both the desktop row and the mobile dropdown.
  const links = (
    <>
      <NavLink to="/jobs" className={linkClass} onClick={() => setOpen(false)}>
        Browse Jobs
      </NavLink>

      {isStudent && (
        <NavLink
          to="/applied"
          className={linkClass}
          onClick={() => setOpen(false)}
        >
          Applied Jobs
        </NavLink>
      )}

      {isRecruiter && (
        <>
          <NavLink
            to="/recruiter/jobs"
            className={linkClass}
            onClick={() => setOpen(false)}
          >
            My Jobs
          </NavLink>
          <NavLink
            to="/recruiter/post-job"
            className={linkClass}
            onClick={() => setOpen(false)}
          >
            Post Job
          </NavLink>
        </>
      )}

      {isAuthenticated && (
        <NavLink
          to="/profile"
          className={linkClass}
          onClick={() => setOpen(false)}
        >
          Profile
        </NavLink>
      )}
    </>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        {/* Logo - always goes home */}
        <Link to="/" className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-600 text-sm font-bold text-white">
            JP
          </span>
          <span className="text-lg font-bold text-slate-900">JobPortal</span>
        </Link>

        {/* Desktop links - hidden below the md breakpoint */}
        <div className="hidden items-center gap-1 md:flex">{links}</div>

        {/* Desktop auth buttons */}
        <div className="hidden items-center gap-2 md:flex">
          {isAuthenticated ? (
            <>
              <span className="text-sm text-slate-500">
                Hi, <span className="font-medium text-slate-800">{user.name}</span>
              </span>
              <button onClick={handleLogout} className="btn-outline">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-outline">
                Login
              </Link>
              <Link to="/register" className="btn-primary">
                Register
              </Link>
            </>
          )}
        </div>

        {/* Hamburger - only visible on small screens */}
        <button
          onClick={() => setOpen((v) => !v)}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
          aria-label="Toggle menu"
        >
          <svg
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d={open ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"}
            />
          </svg>
        </button>
      </nav>

      {/* Mobile dropdown - only rendered when "open" is true */}
      {open && (
        <div className="flex flex-col gap-1 border-t border-slate-200 px-4 py-3 md:hidden">
          {links}
          {isAuthenticated ? (
            <button onClick={handleLogout} className="btn-outline mt-2">
              Logout
            </button>
          ) : (
            <div className="mt-2 flex gap-2">
              <Link
                to="/login"
                className="btn-outline flex-1"
                onClick={() => setOpen(false)}
              >
                Login
              </Link>
              <Link
                to="/register"
                className="btn-primary flex-1"
                onClick={() => setOpen(false)}
              >
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
