import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import { formatDate, formatSalary, getErrorMessage } from "../../utils/helpers";
import Loader from "../../components/Loader";
import Alert from "../../components/Alert";

/**
 * RecruiterJobs page (recruiters only)
 * The recruiter's dashboard: every job they posted, with edit/delete
 * buttons and a link to the applicants for each job.
 */
const RecruiterJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Holds the id of the job currently being deleted, so we can disable
  // just that one button instead of all of them.
  const [deletingId, setDeletingId] = useState(null);

  // Load my jobs once when the page opens.
  useEffect(() => {
    const fetchMyJobs = async () => {
      try {
        const { data } = await api.get("/jobs/my/jobs");
        setJobs(data.jobs);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };

    fetchMyJobs();
  }, []);

  const handleDelete = async (job) => {
    // Deleting is permanent, so always confirm first.
    const ok = window.confirm(
      `Delete "${job.title}"?\nThis also removes all ${job.applicationCount} application(s) for it.`
    );
    if (!ok) return;

    setDeletingId(job._id);
    setError("");
    setSuccess("");

    try {
      await api.delete(`/jobs/${job._id}`);

      // Remove it from local state so the UI updates without a refetch.
      setJobs((prev) => prev.filter((j) => j._id !== job._id));
      setSuccess(`"${job.title}" was deleted.`);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) return <Loader label="Loading your jobs..." />;

  // Total applications across all jobs, for the little stat card.
  const totalApplications = jobs.reduce(
    (sum, job) => sum + (job.applicationCount || 0),
    0
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">My Jobs</h1>
          <p className="text-slate-500">
            {jobs.length} {jobs.length === 1 ? "job" : "jobs"} ·{" "}
            {totalApplications}{" "}
            {totalApplications === 1 ? "application" : "applications"}
          </p>
        </div>

        <Link to="/recruiter/post-job" className="btn-primary">
          + Post New Job
        </Link>
      </div>

      <Alert type="error" message={error} />
      <Alert type="success" message={success} />

      {jobs.length === 0 ? (
        <div className="card text-center">
          <p className="text-lg font-medium text-slate-700">
            You have not posted any jobs yet
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Post your first opening and start receiving applications.
          </p>
          <Link to="/recruiter/post-job" className="btn-primary mt-4">
            Post a Job
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => (
            <div key={job._id} className="card">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-semibold text-slate-900">
                      {job.title}
                    </h3>
                    <span className="badge bg-brand-50 text-brand-700">
                      {job.jobType}
                    </span>
                  </div>

                  <p className="text-sm text-slate-500">{job.company}</p>

                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600">
                    <span>📍 {job.location}</span>
                    <span>💰 {formatSalary(job.salary)}</span>
                    <span>🗓 Posted {formatDate(job.createdAt)}</span>
                  </div>
                </div>

                {/* Applicant counter badge */}
                <Link
                  to={`/recruiter/jobs/${job._id}/applicants`}
                  className="rounded-lg bg-slate-100 px-4 py-2 text-center transition hover:bg-slate-200"
                >
                  <span className="block text-xl font-bold text-slate-900">
                    {job.applicationCount ?? 0}
                  </span>
                  <span className="text-xs text-slate-500">applicants</span>
                </Link>
              </div>

              {/* Action row */}
              <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                <Link to={`/jobs/${job._id}`} className="btn-outline">
                  View
                </Link>
                <Link
                  to={`/recruiter/edit-job/${job._id}`}
                  className="btn-outline"
                >
                  Edit
                </Link>
                <Link
                  to={`/recruiter/jobs/${job._id}/applicants`}
                  className="btn-outline"
                >
                  Applicants
                </Link>
                <button
                  onClick={() => handleDelete(job)}
                  className="btn-danger"
                  disabled={deletingId === job._id}
                >
                  {deletingId === job._id ? "Deleting..." : "Delete"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RecruiterJobs;
