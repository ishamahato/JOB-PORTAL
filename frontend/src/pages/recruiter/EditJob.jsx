import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../api/axios";
import { getErrorMessage, JOB_TYPES } from "../../utils/helpers";
import Loader from "../../components/Loader";
import Alert from "../../components/Alert";

/**
 * EditJob page (recruiters only)
 * Loads an existing job into a form, then saves it with PUT /api/jobs/:id.
 * The backend also checks ownership, so a recruiter cannot edit someone
 * else's job even by typing the URL directly.
 */
const EditJob = () => {
  const { id } = useParams(); // the job id from /recruiter/edit-job/:id
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    company: "",
    location: "",
    salary: "",
    jobType: "Full-time",
    description: "",
  });

  const [loading, setLoading] = useState(true); // fetching the job
  const [saving, setSaving] = useState(false); // submitting the form
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Step 1: load the current values into the form.
  useEffect(() => {
    const fetchJob = async () => {
      try {
        const { data } = await api.get(`/jobs/${id}`);
        const job = data.job;

        setForm({
          title: job.title,
          company: job.company,
          location: job.location,
          salary: String(job.salary), // inputs work best with strings
          jobType: job.jobType,
          description: job.description,
        });
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [id]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  // Step 2: send the updated values.
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);

    try {
      await api.put(`/jobs/${id}`, { ...form, salary: Number(form.salary) });
      setSuccess("Job updated successfully. Redirecting...");

      // Small pause so the user sees the message, then go back to the list.
      setTimeout(() => navigate("/recruiter/jobs", { replace: true }), 900);
    } catch (err) {
      setError(getErrorMessage(err));
      setSaving(false); // only re-enable on failure
    }
  };

  if (loading) return <Loader label="Loading job..." />;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="mb-1 text-3xl font-bold text-slate-900">Edit job</h1>
      <p className="mb-6 text-slate-500">
        Update the details and save your changes.
      </p>

      <div className="card">
        <Alert type="error" message={error} />
        <Alert type="success" message={success} />

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="title">
                Job title
              </label>
              <input
                id="title"
                name="title"
                className="input"
                value={form.title}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label className="label" htmlFor="company">
                Company
              </label>
              <input
                id="company"
                name="company"
                className="input"
                value={form.company}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label className="label" htmlFor="location">
                Location
              </label>
              <input
                id="location"
                name="location"
                className="input"
                value={form.location}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label className="label" htmlFor="salary">
                Annual salary (₹)
              </label>
              <input
                id="salary"
                name="salary"
                type="number"
                min="0"
                className="input"
                value={form.salary}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div>
            <label className="label" htmlFor="jobType">
              Job type
            </label>
            <select
              id="jobType"
              name="jobType"
              className="input"
              value={form.jobType}
              onChange={handleChange}
              required
            >
              {JOB_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label" htmlFor="description">
              Description
            </label>
            <textarea
              id="description"
              name="description"
              rows="8"
              className="input resize-y"
              value={form.description}
              onChange={handleChange}
              required
              minLength={10}
            />
          </div>

          <div className="flex gap-3">
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? "Saving..." : "Save changes"}
            </button>
            <button
              type="button"
              className="btn-outline"
              onClick={() => navigate("/recruiter/jobs")}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditJob;
