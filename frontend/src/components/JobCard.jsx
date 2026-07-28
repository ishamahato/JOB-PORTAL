import { Link } from "react-router-dom";
import { formatSalary, formatDate } from "../utils/helpers";

/**
 * JobCard
 * A reusable summary card for one job. Used on Home and Jobs pages.
 *
 * Props:
 *   job - a job object from the API
 */
const JobCard = ({ job }) => {
  return (
    <div className="card flex flex-col transition hover:shadow-md">
      {/* Title + job type badge */}
      <div className="mb-2 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">{job.title}</h3>
          <p className="text-sm text-slate-500">{job.company}</p>
        </div>
        <span className="badge shrink-0 bg-brand-50 text-brand-700">
          {job.jobType}
        </span>
      </div>

      {/* Location + salary */}
      <div className="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600">
        <span>📍 {job.location}</span>
        <span>💰 {formatSalary(job.salary)}</span>
      </div>

      {/* Description preview. line-clamp-2 cuts it to two lines. */}
      <p className="mb-4 line-clamp-2 text-sm text-slate-600">
        {job.description}
      </p>

      {/* Footer: posted date + link to the details page.
          mt-auto pushes this row to the bottom so all cards line up. */}
      <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3">
        <span className="text-xs text-slate-400">
          Posted {formatDate(job.createdAt)}
        </span>
        <Link to={`/jobs/${job._id}`} className="btn-primary">
          View Details
        </Link>
      </div>
    </div>
  );
};

export default JobCard;
