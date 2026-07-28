/**
 * notFound
 * Runs when no route matched the request URL.
 * Sends a clean 404 JSON instead of Express's default HTML page.
 */
const notFound = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

/**
 * errorHandler
 * The single place where every thrown error ends up.
 * Express recognises it as an error handler because it has 4 arguments.
 */
const errorHandler = (err, req, res, next) => {
  // Default values, overwritten below for known error types.
  let statusCode = err.statusCode || 500;
  let message = err.message || "Something went wrong on the server";

  // 1) Bad ObjectId, e.g. /api/jobs/abc  -> Mongoose CastError
  if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  }

  // 2) Schema validation failed -> collect every field message
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(", ");
  }

  // 3) Duplicate key (code 11000), e.g. email already registered
  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue || {})[0] || "field";
    message = `Duplicate value for ${field}. It already exists.`;
  }

  // Log the full stack in development to make debugging easy.
  if (process.env.NODE_ENV !== "production") {
    console.error("🔥 Error:", err);
  }

  res.status(statusCode).json({ success: false, message });
};

module.exports = { notFound, errorHandler };
