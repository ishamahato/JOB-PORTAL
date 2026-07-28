import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import { getErrorMessage, JOB_TYPES } from "../../utils/helpers";
import Alert from "../../components/Alert";

/**
 * PostJob page (recruiters only)
 * A form that creates a new job via POST /api/jobs.
 */
const PostJob = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    company: "",
    location: "",
    salary: "",
    jobType: "Full-time", // sensible default
    description: "",
  });

  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      // salary arrives as a string from the input, so convert it.
      await api.post("/jobs", { ...form, salary: Number(form.salary) });

      // Success -> go to the recruiter's job list.
      navigate("/recruiter/jobs", { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="mb-1 text-3xl font-bold text-slate-900">Post a new job</h1>
      <p className="mb-6 text-slate-500">
        Fill in the details below. All fields are required.
      </p>

      <div className="card">
        <Alert type="error" message={error} />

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
                placeholder="Frontend Developer"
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
                placeholder="Acme Pvt Ltd"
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
                placeholder="Bengaluru / Remote"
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
                placeholder="600000"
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
              {/* Options come from the shared list so they always match the model. */}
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
              placeholder="Describe the role, responsibilities and requirements..."
              value={form.description}
              onChange={handleChange}
              required
              minLength={10}
            />
          </div>

          <div className="flex gap-3">
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? "Posting..." : "Post Job"}
            </button>
            <button
              type="button"
              className="btn-outline"
              onClick={() => navigate(-1)} // -1 = go back one page in history
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PostJob;
