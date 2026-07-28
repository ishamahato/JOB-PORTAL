import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/**
 * Unauthorized (403)
 * Shown when a logged-in user opens a page meant for the other role,
 * e.g. a student visiting /recruiter/post-job.
 */
const Unauthorized = () => {
  const { user, isRecruiter } = useAuth();

  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center">
      <p className="text-6xl">🚫</p>
      <h1 className="mt-3 text-2xl font-bold text-slate-900">Access denied</h1>
      <p className="mt-2 text-slate-500">
        This page is not available for your account
        {user ? ` (${user.role})` : ""}.
      </p>

      {/* Send them somewhere useful for their actual role. */}
      <Link
        to={isRecruiter ? "/recruiter/jobs" : "/jobs"}
        className="btn-primary mt-6"
      >
        Go to my dashboard
      </Link>
    </div>
  );
};

export default Unauthorized;
