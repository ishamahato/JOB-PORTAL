/**
 * Small helper functions shared by several pages.
 */

// Turn 1200000 into "₹12,00,000"
export const formatSalary = (salary) => {
  if (salary === undefined || salary === null || salary === "") return "—";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(salary));
};

// Turn an ISO date string into "28 Jul 2026"
export const formatDate = (dateString) => {
  if (!dateString) return "—";
  return new Date(dateString).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

/**
 * Pull a readable message out of any Axios error.
 * The backend sends { success:false, message:"..." } so we prefer that.
 */
export const getErrorMessage = (error) =>
  error?.response?.data?.message ||
  error?.message ||
  "Something went wrong. Please try again.";

// Tailwind colours for each application status
export const statusStyles = {
  pending: "bg-amber-100 text-amber-800",
  reviewed: "bg-blue-100 text-blue-800",
  accepted: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
};

// The job types the backend accepts (kept in sync with models/Job.js)
export const JOB_TYPES = [
  "Full-time",
  "Part-time",
  "Internship",
  "Contract",
  "Remote",
];
