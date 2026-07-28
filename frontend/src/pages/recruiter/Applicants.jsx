import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../../api/axios";
import { formatDate, getErrorMessage, statusStyles } from "../../utils/helpers";
import Loader from "../../components/Loader";
import Alert from "../../components/Alert";

// The statuses a recruiter can set, kept in sync with the Application model.
const STATUSES = ["pending", "reviewed", "accepted", "rejected"];

/**
 * Applicants page (recruiters only)
 * Lists everyone who applied to one job, and lets the recruiter change
 * each application's status.
 */
const Applicants = () => {
  const { jobId } = useParams(); // from /recruiter/jobs/:jobId/applicants

  const [job, setJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Id of the application whose dropdown is currently saving.
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    const fetchApplicants = async () => {
      try {
        const { data } = await api.get(`/applications/job/${jobId}`);
        setJob(data.job); // { _id, title, company }
        setApplications(data.applications);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };

    fetchApplicants();
  }, [jobId]);

  const handleStatusChange = async (applicationId, status) => {
    setUpdatingId(applicationId);
    setError("");

    try {
      await api.put(`/applications/${applicationId}/status`, { status });

      // Update just that one row in local state.
      setApplications((prev) =>
        prev.map((app) => (app._id === applicationId ? { ...app, status } : app))
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) return <Loader label="Loading applicants..." />;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Link
        to="/recruiter/jobs"
        className="mb-6 inline-block text-sm text-slate-500 hover:text-slate-800"
      >
        ← Back to my jobs
      </Link>

      <h1 className="text-3xl font-bold text-slate-900">Applicants</h1>
      {job && (
        <p className="mb-6 text-slate-500">
          {job.title} at {job.company} · {applications.length}{" "}
          {applications.length === 1 ? "applicant" : "applicants"}
        </p>
      )}

      <Alert type="error" message={error} />

      {applications.length === 0 ? (
        <div className="card text-center">
          <p className="text-lg font-medium text-slate-700">No applicants yet</p>
          <p className="mt-1 text-sm text-slate-500">
            Share the job link to attract more candidates.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => (
            <div key={app._id} className="card">
              <div className="flex flex-wrap items-start justify-between gap-4">
                {/* ---- Candidate details ---- */}
                <div className="flex min-w-0 gap-4">
                  <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-brand-600 text-lg font-bold text-white">
                    {/* Optional chaining (?.) protects us if the user was deleted */}
                    {app.applicant?.name?.charAt(0).toUpperCase() || "?"}
                  </div>

                  <div className="min-w-0">
                    <h3 className="font-semibold text-slate-900">
                      {app.applicant?.name || "Unknown applicant"}
                    </h3>
                    <p className="truncate text-sm text-slate-500">
                      {app.applicant?.email}
                    </p>
                    {app.applicant?.phone && (
                      <p className="text-sm text-slate-500">
                        📞 {app.applicant.phone}
                      </p>
                    )}

                    {app.applicant?.bio && (
                      <p className="mt-2 max-w-xl text-sm text-slate-600">
                        {app.applicant.bio}
                      </p>
                    )}

                    {/* Skill chips */}
                    {app.applicant?.skills?.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {app.applicant.skills.map((skill, i) => (
                          <span
                            key={`${skill}-${i}`}
                            className="badge bg-slate-100 text-slate-700"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}

                    <p className="mt-2 text-xs text-slate-400">
                      Applied on {formatDate(app.createdAt)}
                    </p>
                  </div>
                </div>

                {/* ---- Status controls ---- */}
                <div className="flex flex-col items-end gap-2">
                  <span
                    className={`badge capitalize ${
                      statusStyles[app.status] || statusStyles.pending
                    }`}
                  >
                    {app.status}
                  </span>

                  <select
                    className="input w-40"
                    value={app.status}
                    disabled={updatingId === app._id}
                    onChange={(e) => handleStatusChange(app._id, e.target.value)}
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s} className="capitalize">
                        {s}
                      </option>
                    ))}
                  </select>

                  {/* Mailto link so the recruiter can contact the candidate */}
                  {app.applicant?.email && (
                    <a
                      href={`mailto:${app.applicant.email}`}
                      className="text-sm font-medium text-brand-600 hover:underline"
                    >
                      Email candidate →
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Applicants;
