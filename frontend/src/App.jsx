import { Routes, Route } from "react-router-dom";

// Layout pieces shown on every page
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";

// Public pages
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Jobs from "./pages/Jobs";
import JobDetails from "./pages/JobDetails";
import NotFound from "./pages/NotFound";
import Unauthorized from "./pages/Unauthorized";

// Shared / student pages
import Profile from "./pages/Profile";
import AppliedJobs from "./pages/AppliedJobs";

// Recruiter pages
import PostJob from "./pages/recruiter/PostJob";
import EditJob from "./pages/recruiter/EditJob";
import RecruiterJobs from "./pages/recruiter/RecruiterJobs";
import Applicants from "./pages/recruiter/Applicants";

/**
 * App
 * Holds the page layout and every route in the application.
 *
 * Route groups:
 *   1. Public          - anyone, logged in or not
 *   2. Any logged-in   - <ProtectedRoute /> with no roles
 *   3. Students only   - <ProtectedRoute allowedRoles={["student"]} />
 *   4. Recruiters only - <ProtectedRoute allowedRoles={["recruiter"]} />
 */
const App = () => {
  return (
    // flex + min-h-screen keeps the footer at the bottom on short pages.
    <div className="flex min-h-screen flex-col">
      <Navbar />

      {/* flex-1 makes the main area grow to fill the leftover space. */}
      <main className="flex-1">
        <Routes>
          {/* ---------- 1. Public routes ---------- */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/jobs/:id" element={<JobDetails />} />
          <Route path="/unauthorized" element={<Unauthorized />} />

          {/* ---------- 2. Any logged-in user ---------- */}
          {/* The parent has no "path", so it only wraps its children. */}
          <Route element={<ProtectedRoute />}>
            <Route path="/profile" element={<Profile />} />
          </Route>

          {/* ---------- 3. Students only ---------- */}
          <Route element={<ProtectedRoute allowedRoles={["student"]} />}>
            <Route path="/applied" element={<AppliedJobs />} />
          </Route>

          {/* ---------- 4. Recruiters only ---------- */}
          <Route element={<ProtectedRoute allowedRoles={["recruiter"]} />}>
            <Route path="/recruiter/jobs" element={<RecruiterJobs />} />
            <Route path="/recruiter/post-job" element={<PostJob />} />
            <Route path="/recruiter/edit-job/:id" element={<EditJob />} />
            <Route
              path="/recruiter/jobs/:jobId/applicants"
              element={<Applicants />}
            />
          </Route>

          {/* ---------- Catch-all: must stay last ---------- */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
};

export default App;
