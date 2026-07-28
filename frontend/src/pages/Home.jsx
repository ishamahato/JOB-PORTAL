import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../utils/helpers";
import JobCard from "../components/JobCard";
import Loader from "../components/Loader";
import Alert from "../components/Alert";

/**
 * Home page
 * The public landing page: a hero section plus the six newest jobs.
 */
const Home = () => {
  const { isAuthenticated, isRecruiter } = useAuth();

  const [jobs, setJobs] = useState([]); // the latest jobs
  const [loading, setLoading] = useState(true); // spinner flag
  const [error, setError] = useState("");

  // Fetch the newest 6 jobs once, when the page first renders.
  useEffect(() => {
    const fetchLatest = async () => {
      try {
        const { data } = await api.get("/jobs", { params: { limit: 6 } });
        setJobs(data.jobs);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };

    fetchLatest();
  }, []);

  return (
    <div>
      {/* ---------- Hero ---------- */}
      <section className="bg-gradient-to-b from-brand-50 to-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-20 text-center">
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Find the job that fits <span className="text-brand-600">you</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600">
            Browse openings from top companies, apply in one click, and track
            every application in one place.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/jobs" className="btn-primary px-6 py-3 text-base">
              Browse Jobs
            </Link>

            {/* Show "Get started" only to logged-out visitors,
                and "Post a Job" only to recruiters. */}
            {!isAuthenticated && (
              <Link to="/register" className="btn-outline px-6 py-3 text-base">
                Get started free
              </Link>
            )}
            {isRecruiter && (
              <Link
                to="/recruiter/post-job"
                className="btn-outline px-6 py-3 text-base"
              >
                Post a Job
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* ---------- How it works ---------- */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <div className="grid gap-6 sm:grid-cols-3">
          {[
            {
              icon: "🔍",
              title: "Search",
              text: "Filter by keyword, location, job type and salary.",
            },
            {
              icon: "📤",
              title: "Apply",
              text: "One click to apply. No duplicate applications, ever.",
            },
            {
              icon: "📊",
              title: "Track",
              text: "Watch your status move from pending to accepted.",
            },
          ].map((step) => (
            // key is required by React whenever we render a list
            <div key={step.title} className="card text-center">
              <div className="mb-2 text-3xl">{step.icon}</div>
              <h3 className="mb-1 font-semibold text-slate-900">{step.title}</h3>
              <p className="text-sm text-slate-600">{step.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- Latest jobs ---------- */}
      <section className="mx-auto max-w-6xl px-4 pb-14">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-900">Latest openings</h2>
          <Link
            to="/jobs"
            className="text-sm font-medium text-brand-600 hover:underline"
          >
            View all →
          </Link>
        </div>

        <Alert type="error" message={error} />

        {/* Three states: loading, empty, and a grid of results. */}
        {loading ? (
          <Loader label="Loading jobs..." />
        ) : jobs.length === 0 ? (
          <div className="card text-center text-slate-500">
            No jobs posted yet. Check back soon!
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {jobs.map((job) => (
              <JobCard key={job._id} job={job} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;
