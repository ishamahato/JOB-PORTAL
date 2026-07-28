import { useCallback, useEffect, useState } from "react";
import api from "../api/axios";
import { getErrorMessage, JOB_TYPES } from "../utils/helpers";
import JobCard from "../components/JobCard";
import Loader from "../components/Loader";
import Alert from "../components/Alert";

// The starting value of the filter form, reused by the Reset button.
const emptyFilters = {
  keyword: "",
  location: "",
  jobType: "",
  minSalary: "",
  sort: "newest",
};

/**
 * Jobs page
 * Browse + search every job, with filters, sorting and pagination.
 */
const Jobs = () => {
  // What the user is typing right now.
  const [filters, setFilters] = useState(emptyFilters);

  // What we actually sent to the server. We only update this on submit,
  // so the list does not refetch on every keystroke.
  const [applied, setApplied] = useState(emptyFilters);

  const [page, setPage] = useState(1);
  const [data, setData] = useState({ jobs: [], total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /**
   * fetchJobs is wrapped in useCallback so its identity only changes when
   * "applied" or "page" changes. That keeps the useEffect below honest.
   */
  const fetchJobs = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      // Build the query string, dropping empty values so the URL stays clean.
      const params = { page, limit: 9 };
      if (applied.keyword) params.keyword = applied.keyword;
      if (applied.location) params.location = applied.location;
      if (applied.jobType) params.jobType = applied.jobType;
      if (applied.minSalary) params.minSalary = applied.minSalary;
      if (applied.sort && applied.sort !== "newest") params.sort = applied.sort;

      const res = await api.get("/jobs", { params });
      setData(res.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [applied, page]);

  // Re-run the fetch whenever the filters or the page change.
  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const handleChange = (e) =>
    setFilters({ ...filters, [e.target.name]: e.target.value });

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1); // a new search always starts on page 1
    setApplied(filters); // this triggers the refetch
  };

  const handleReset = () => {
    setFilters(emptyFilters);
    setApplied(emptyFilters);
    setPage(1);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="mb-1 text-3xl font-bold text-slate-900">Browse Jobs</h1>
      <p className="mb-6 text-slate-500">
        {data.total} {data.total === 1 ? "job" : "jobs"} available
      </p>

      {/* ---------- Filter bar ---------- */}
      <form onSubmit={handleSearch} className="card mb-8">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="label" htmlFor="keyword">
              Keyword
            </label>
            <input
              id="keyword"
              name="keyword"
              className="input"
              placeholder="React, designer..."
              value={filters.keyword}
              onChange={handleChange}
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
              placeholder="Remote, Pune..."
              value={filters.location}
              onChange={handleChange}
            />
          </div>

          <div>
            <label className="label" htmlFor="jobType">
              Job type
            </label>
            <select
              id="jobType"
              name="jobType"
              className="input"
              value={filters.jobType}
              onChange={handleChange}
            >
              <option value="">All types</option>
              {JOB_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label" htmlFor="minSalary">
              Minimum salary
            </label>
            <input
              id="minSalary"
              name="minSalary"
              type="number"
              min="0"
              className="input"
              placeholder="400000"
              value={filters.minSalary}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-end gap-3">
          <div className="w-full sm:w-48">
            <label className="label" htmlFor="sort">
              Sort by
            </label>
            <select
              id="sort"
              name="sort"
              className="input"
              value={filters.sort}
              onChange={handleChange}
            >
              <option value="newest">Newest first</option>
              <option value="salary">Salary: high to low</option>
              <option value="salaryAsc">Salary: low to high</option>
            </select>
          </div>

          <button type="submit" className="btn-primary">
            Search
          </button>
          <button type="button" onClick={handleReset} className="btn-outline">
            Reset
          </button>
        </div>
      </form>

      <Alert type="error" message={error} />

      {/* ---------- Results ---------- */}
      {loading ? (
        <Loader label="Searching jobs..." />
      ) : data.jobs.length === 0 ? (
        <div className="card text-center">
          <p className="text-lg font-medium text-slate-700">No jobs found</p>
          <p className="mt-1 text-sm text-slate-500">
            Try removing a filter or searching for something broader.
          </p>
        </div>
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {data.jobs.map((job) => (
              <JobCard key={job._id} job={job} />
            ))}
          </div>

          {/* ---------- Pagination (hidden when there is only one page) ---------- */}
          {data.pages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-2">
              <button
                className="btn-outline"
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
              >
                ← Previous
              </button>

              <span className="px-3 text-sm text-slate-600">
                Page {data.page} of {data.pages}
              </span>

              <button
                className="btn-outline"
                disabled={page >= data.pages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Jobs;
