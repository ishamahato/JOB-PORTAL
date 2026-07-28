import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import { formatDate, getErrorMessage } from "../utils/helpers";
import Alert from "../components/Alert";

/**
 * Profile page
 * Shows the logged-in user's details and lets them edit
 * name, phone, bio and skills. Email and role are read-only.
 */
const Profile = () => {
  const { user, updateUser } = useAuth();

  const [form, setForm] = useState({
    name: "",
    phone: "",
    bio: "",
    skills: "", // kept as a comma separated string while editing
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);

  /**
   * Copy the context user into the form.
   * Runs again if the user object changes (e.g. after a save).
   */
  useEffect(() => {
    if (!user) return;
    setForm({
      name: user.name || "",
      phone: user.phone || "",
      bio: user.bio || "",
      skills: (user.skills || []).join(", "), // array -> "React, Node"
    });
  }, [user]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);

    try {
      const { data } = await api.put("/auth/profile", {
        name: form.name,
        phone: form.phone,
        bio: form.bio,
        // "React, Node" -> ["React","Node"]. filter(Boolean) drops empties.
        skills: form.skills
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      });

      updateUser(data.user); // refresh the context + localStorage
      setSuccess("Profile updated successfully.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  // Should never happen (ProtectedRoute guards this page) but it is a cheap guard.
  if (!user) return null;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-bold text-slate-900">My Profile</h1>

      {/* ---------- Summary card ---------- */}
      <div className="card mb-6 flex flex-wrap items-center gap-4">
        {/* Avatar: the first letter of the name in a coloured circle. */}
        <div className="grid h-16 w-16 place-items-center rounded-full bg-brand-600 text-2xl font-bold text-white">
          {user.name.charAt(0).toUpperCase()}
        </div>

        <div className="min-w-0">
          <h2 className="text-xl font-semibold text-slate-900">{user.name}</h2>
          <p className="truncate text-sm text-slate-500">{user.email}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="badge bg-brand-50 capitalize text-brand-700">
              {user.role}
            </span>
            <span className="text-xs text-slate-400">
              Joined {formatDate(user.createdAt)}
            </span>
          </div>
        </div>
      </div>

      {/* ---------- Edit form ---------- */}
      <div className="card">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">
          Edit details
        </h2>

        <Alert type="error" message={error} />
        <Alert type="success" message={success} />

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="name">
                Full name
              </label>
              <input
                id="name"
                name="name"
                className="input"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label className="label" htmlFor="phone">
                Phone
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
          </div>

          {/* Email is shown but disabled - changing it would break login. */}
          <div>
            <label className="label" htmlFor="email">
              Email <span className="text-slate-400">(cannot be changed)</span>
            </label>
            <input
              id="email"
              className="input cursor-not-allowed bg-slate-100"
              value={user.email}
              disabled
              readOnly
            />
          </div>

          <div>
            <label className="label" htmlFor="bio">
              Bio
            </label>
            <textarea
              id="bio"
              name="bio"
              rows="4"
              className="input resize-y"
              placeholder="Tell recruiters about yourself..."
              value={form.bio}
              onChange={handleChange}
              maxLength={500}
            />
            {/* Live character counter */}
            <p className="mt-1 text-right text-xs text-slate-400">
              {form.bio.length}/500
            </p>
          </div>

          <div>
            <label className="label" htmlFor="skills">
              Skills <span className="text-slate-400">(comma separated)</span>
            </label>
            <input
              id="skills"
              name="skills"
              className="input"
              placeholder="React, Node.js, MongoDB"
              value={form.skills}
              onChange={handleChange}
            />

            {/* Live preview of how the skills will be saved. */}
            {form.skills.trim() && (
              <div className="mt-2 flex flex-wrap gap-2">
                {form.skills
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean)
                  .map((skill, index) => (
                    <span
                      key={`${skill}-${index}`}
                      className="badge bg-slate-100 text-slate-700"
                    >
                      {skill}
                    </span>
                  ))}
              </div>
            )}
          </div>

          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? "Saving..." : "Save changes"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
