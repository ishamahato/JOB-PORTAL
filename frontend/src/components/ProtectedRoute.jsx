import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Loader from "./Loader";

/**
 * ProtectedRoute
 * A wrapper route that decides whether the user may see the pages inside it.
 *
 * Props:
 *   allowedRoles - optional array, e.g. ["recruiter"].
 *                  If omitted, any logged-in user is allowed.
 *
 * Usage in App.jsx:
 *   <Route element={<ProtectedRoute allowedRoles={["recruiter"]} />}>
 *     <Route path="/recruiter/jobs" element={<RecruiterJobs />} />
 *   </Route>
 */
const ProtectedRoute = ({ allowedRoles }) => {
  const { user, loading } = useAuth();
  const location = useLocation(); // remembers where the user wanted to go

  // Still checking localStorage / calling /auth/me -> show a spinner.
  // Without this the user would be bounced to /login on every refresh.
  if (loading) return <Loader label="Checking your session..." />;

  // Not logged in -> go to login, and remember the page they wanted.
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Logged in but the wrong role (e.g. a student opening /recruiter/jobs).
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  // All checks passed. <Outlet /> renders the matching child route.
  return <Outlet />;
};

export default ProtectedRoute;
