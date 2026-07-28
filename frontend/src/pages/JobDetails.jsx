import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import {
  formatDate,
  formatSalary,
  getErrorMessage,
  statusStyles,
} from "../utils/helpers";
import Loader from "../components/Loader";
import Alert from "../components/Alert";

/**
 * JobDetails page
 * Shows one full job. Students also get an Apply button here.
 */
const JobDetails = () => {
  // useParams reads ":id" from the URL /jobs/:id
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, isStudent } = useAuth();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Application state for the logged-in student.
  const [applied, setApplied] = useState(false);
  const [appStatus, setAppStatus] = useState(null);
  const [applying, setApplying] = useState(false);
  const [success, setSuccess] = useState("");

  // Load the job whenever the id in the URL changes.
  useEffect(() => {
    const fetchJob = async () => {
      setLoading(true);
      setError("");
      try {
        const { data } = await api.get(`/jobs/${id}`);
        setJob(data.job);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [id]);

  // Separately ask the server "have I already applied?" - students only.
  useEffect(() => {
    if (!isStudent) return; // recruiters and guests skip this

    const checkApplied = async () => {
      try {
        const { data } = await api.get(`/applications/check/${id}`);
        setApplied(data.applied);
        setAppStatus(data.status);
      } catch {
        // Not critical - if it fails we simply show the Apply button.
      }
    };

    checkApplied();
  }, [id, isStudent]);

  const handleApply = async () => {
    // A guest clicking Apply is sent to login first.
    if (!isAuthenticated) return navigate("/login");

    setApplying(true);
    setError("");
    setSuccess("");

    try {
      await api.post(`/applications/${id}`);
      setApplied(true);
      setAppStatus("pending");
      setSuccess("Application submitted! Track it under Applied Jobs.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setApplying(false);
    }
  };

  if (loading) return <Loader label="Loading job..." />;

  // The job id was wrong or the job was deleted.
  if (error && !job) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <Alert type="error" message={error} />
        <Link to="/jobs" className="btn-outline">
          ← Back to jobs
        </Link>
      </div>
    );
  }

  if (!job) return null;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <Link
        to="/jobs"
        className="mb-6 inline-block text-sm text-slate-500 hover:text-slate-800"
      >
        ← Back to all jobs
      </Link>

      <Alert type="error" message={error} />
      <Alert type="success" message={success} />

      {/* ---------- Header card ---------- */}
      <div className="card">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">{job.title}</h1>
            <p className="mt-1 text-lg text-slate-600">{job.company}</p>
          </div>
          <span className="badge bg-brand-50 text-brand-700">{job.jobType}</span>
        </div>

        {/* Quick facts grid */}
        <div className="mt-6 grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-3">
          <Fact label="Location" value={job.location} />
          <Fact label="Salary" value={formatSalary(job.salary)} />
          <Fact label="Posted on" value={formatDate(job.createdAt)} />
        </div>

        {/* ---------- Apply area ---------- */}
        <div className="mt-6 border-t border-slate-100 pt-6">
          {!isAuthenticated ? (
            <div className="flex flex-wrap items-center gap-3">
              <Link to="/login" className="btn-primary">
                Login to apply
              </Link>
              <span className="text-sm text-slate-500">
                Students can apply in one click.
              </span>
            </div>
          ) : !isStudent ? (
            // Recruiters see an explanation instead of a button.
            <p className="text-sm text-slate-500">
              You are logged in as a recruiter, so you cannot apply to jobs.
            </p>
          ) : applied ? (
            // Already applied -> show the current status, no button.
            <div className="flex flex-wrap items-center gap-3">
              <span
                className={`badge ${statusStyles[appStatus] || statusStyles.pending}`}
              >
                {appStatus}
              </span>
              <span className="text-sm text-slate-600">
                You have already applied to this job.
              </span>
              <Link to="/applied" className="text-sm font-medium text-brand-600 hover:underline">
                View my applications →
              </Link>
            </div>
          ) : (
            <button
              onClick={handleApply}
              className="btn-primary px-6 py-3"
              disabled={applying}
            >
              {applying ? "Submitting..." : "Apply Now"}
            </button>
          )}
        </div>
      </div>

      {/* ---------- Description ---------- */}
      <div className="card mt-6">
        <h2 className="mb-3 text-xl font-semibold text-slate-900">
          Job description
        </h2>
        {/* whitespace-pre-line keeps the line breaks the recruiter typed. */}
        <p className="whitespace-pre-line leading-relaxed text-slate-700">
          {job.description}
        </p>
      </div>

      {/* ---------- Recruiter info (only if the API populated it) ---------- */}
      {job.postedBy && (
        <div className="card mt-6">
          <h2 className="mb-3 text-xl font-semibold text-slate-900">
            Posted by
          </h2>
          <p className="font-medium text-slate-800">{job.postedBy.name}</p>
          <p className="text-sm text-slate-500">{job.postedBy.email}</p>
        </div>
      )}
    </div>
  );
};

/**
 * Fact - a tiny local component for the label/value pairs above.
 * Keeping it in this file is fine because nothing else uses it.
 */
const Fact = ({ label, value }) => (
  <div>
    <p className="text-xs uppercase tracking-wide text-slate-400">{label}</p>
    <p className="mt-1 font-medium text-slate-800">{value}</p>
  </div>
);

export default JobDetails;
