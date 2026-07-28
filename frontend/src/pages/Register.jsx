import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../utils/helpers";
import Alert from "../components/Alert";

/**
 * Register page
 * Creates an account as either a student or a recruiter.
 */
const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "student", // default choice
    phone: "",
  });

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Client-side checks first, so we do not waste a network request.
    if (form.password.length < 6) {
      return setError("Password must be at least 6 characters long.");
    }
    if (form.password !== form.confirmPassword) {
      return setError("Passwords do not match.");
    }

    setSubmitting(true);
    try {
      // confirmPassword is only for the UI - do not send it to the server.
      const user = await register({
        name: form.name,
        email: form.email,
        password: form.password,
        role: form.role,
        phone: form.phone,
      });

      // Registration also logs the user in, so go straight to their area.
      navigate(user.role === "recruiter" ? "/recruiter/jobs" : "/jobs", {
        replace: true,
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-12">
      <div className="card">
        <h1 className="mb-1 text-2xl font-bold text-slate-900">
          Create your account
        </h1>
        <p className="mb-6 text-sm text-slate-500">
          Join as a student to find jobs, or as a recruiter to post them.
        </p>

        <Alert type="error" message={error} />

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Role picker - two big buttons are friendlier than a dropdown. */}
          <div>
            <span className="label">I am a</span>
            <div className="grid grid-cols-2 gap-3">
              {["student", "recruiter"].map((role) => (
                <button
                  key={role}
                  type="button" // type="button" so it does NOT submit the form
                  onClick={() => setForm({ ...form, role })}
                  className={`rounded-lg border px-4 py-3 text-sm font-medium capitalize transition ${
                    form.role === role
                      ? "border-brand-600 bg-brand-50 text-brand-700"
                      : "border-slate-300 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="label" htmlFor="name">
              Full name
            </label>
            <input
              id="name"
              name="name"
              className="input"
              placeholder="Isha Mahato"
              value={form.name}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label className="label" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              className="input"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label className="label" htmlFor="phone">
              Phone <span className="text-slate-400">(optional)</span>
            </label>
            <input
              id="phone"
              name="phone"
              className="input"
              placeholder="9876543210"
              value={form.phone}
              onChange={handleChange}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="password">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                className="input"
                placeholder="Min 6 characters"
                value={form.password}
                onChange={handleChange}
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="confirmPassword">
                Confirm password
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                className="input"
                placeholder="Repeat password"
                value={form.confirmPassword}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <button type="submit" className="btn-primary w-full" disabled={submitting}>
            {submitting ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Already have an account?{" "}
          <Link to="/login" className="font-medium text-brand-600 hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
