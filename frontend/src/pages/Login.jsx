import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../utils/helpers";
import Alert from "../components/Alert";

/**
 * Login page
 * Collects email + password, calls the auth context, then redirects.
 */
const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // One state object for both inputs keeps the code short.
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Where should we go after login?
  // If ProtectedRoute sent us here it stored the original page in state.
  const redirectTo = location.state?.from?.pathname;

  // One handler for every input, matched by the input's "name" attribute.
  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault(); // stop the browser from reloading the page
    setError("");
    setSubmitting(true);

    try {
      const user = await login(form);

      // Go back where they came from, otherwise to their home screen.
      if (redirectTo) {
        navigate(redirectTo, { replace: true });
      } else {
        navigate(user.role === "recruiter" ? "/recruiter/jobs" : "/jobs", {
          replace: true,
        });
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      // Runs whether we succeeded or failed - always re-enable the button.
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-12">
      <div className="card">
        <h1 className="mb-1 text-2xl font-bold text-slate-900">Welcome back</h1>
        <p className="mb-6 text-sm text-slate-500">
          Log in to continue to JobPortal.
        </p>

        <Alert type="error" message={error} />

        <form onSubmit={handleSubmit} className="space-y-4">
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
              required // browser blocks submit if empty
            />
          </div>

          <div>
            <label className="label" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              className="input"
              placeholder="••••••••"
              value={form.password}
              onChange={handleChange}
              required
            />
          </div>

          <button
            type="submit"
            className="btn-primary w-full"
            disabled={submitting} // prevents double submits
          >
            {submitting ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Don&apos;t have an account?{" "}
          <Link to="/register" className="font-medium text-brand-600 hover:underline">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
