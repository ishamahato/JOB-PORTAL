/**
 * Alert
 * A coloured message box for errors and success notes.
 *
 * Props:
 *   type    - "error" | "success" | "info"
 *   message - the text to display (nothing renders if empty)
 */
const Alert = ({ type = "error", message }) => {
  // Nothing to show -> render nothing at all.
  if (!message) return null;

  const styles = {
    error: "bg-red-50 text-red-700 border-red-200",
    success: "bg-green-50 text-green-700 border-green-200",
    info: "bg-blue-50 text-blue-700 border-blue-200",
  };

  return (
    <div
      className={`mb-4 rounded-lg border px-4 py-3 text-sm ${styles[type]}`}
      role="alert" // screen readers announce this
    >
      {message}
    </div>
  );
};

export default Alert;
