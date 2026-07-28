/**
 * Loader
 * A simple spinning circle shown while data is being fetched.
 *
 * Props:
 *   label - optional text under the spinner
 */
const Loader = ({ label = "Loading..." }) => {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16">
      {/* The spin comes from Tailwind's animate-spin class */}
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-brand-600" />
      <p className="text-sm text-slate-500">{label}</p>
    </div>
  );
};

export default Loader;
