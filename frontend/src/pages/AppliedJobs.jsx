import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import {
  formatDate,
  formatSalary,
  getErrorMessage,
  statusStyles,
} from "../utils/helpers";
import Loader from "../components/Loader";
import Alert from "../components/Alert";

/**
 * AppliedJobs page (students only)
 * Lists every job the student applied to, with the current status.
 */
const AppliedJobs = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const { data } = await api.get("/applications/my");
        setApplications(data.applications);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, []);

  if (loading) return <Loader label="Loading your applications..." />;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="mb-1 text-3xl font-bold text-slate-900">Applied Jobs</h1>
      <p className="mb-6 text-slate-500">
        {applications.length}{" "}
        {applications.length === 1 ? "application" : "applications"}
      </p>

      <Alert type="error" message={error} />

      {applications.length === 0 ? (
        // Empty state with a call to action.
        <div className="card text-center">
          <p className="text-lg font-medium text-slate-700">
            You have not applied to any job yet
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Find something you like and apply in one click.
          </p>
          <Link to="/jobs" className="btn-primary mt-4">
            Browse Jobs
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => (
            <div key={app._id} className="card">
              {/* The job may be null if the recruiter deleted it. */}
              {app.job ? (
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h3 className="text-lg font-semibold text-slate-900">
                      {app.job.title}
                    </h3>
                    <p className="text-sm text-slate-500">{app.job.company}</p>

                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600">
                      <span>📍 {app.job.location}</span>
                      <span>💼 {app.job.jobType}</span>
                      <span>💰 {formatSalary(app.job.salary)}</span>
                    </div>

                    <p className="mt-2 text-xs text-slate-400">
                      Applied on {formatDate(app.createdAt)}
                    </p>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    {/* Colour comes from statusStyles in helpers.js */}
                    <span
                      className={`badge capitalize ${
                        statusStyles[app.status] || statusStyles.pending
                      }`}
                    >
                      {app.status}
                    </span>
                    <Link to={`/jobs/${app.job._id}`} className="btn-outline">
                      View Job
                    </Link>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-slate-500">
                  This job has been removed by the recruiter.
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AppliedJobs;
