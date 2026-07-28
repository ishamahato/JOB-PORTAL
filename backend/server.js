// ---------------------------------------------------------------
// 1) Load environment variables FIRST.
// This reads backend/.env and puts every key into process.env.
// It must happen before any file that reads process.env is required.
// ---------------------------------------------------------------
require("dotenv").config();

// ---------------------------------------------------------------
// 2) Third-party packages
// ---------------------------------------------------------------
const express = require("express"); // the web framework
const cors = require("cors"); // lets the browser call this API

// ---------------------------------------------------------------
// 3) Our own files
// ---------------------------------------------------------------
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const jobRoutes = require("./routes/jobRoutes");
const applicationRoutes = require("./routes/applicationRoutes");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

// ---------------------------------------------------------------
// 4) Connect to MongoDB
// ---------------------------------------------------------------
connectDB();

// ---------------------------------------------------------------
// 5) Create the Express application
// ---------------------------------------------------------------
const app = express();

// ---------------------------------------------------------------
// 6) Global middleware (runs on every request, in this order)
// ---------------------------------------------------------------

// CORS: the browser blocks requests between different origins unless the
// server says they are allowed. Our Vite frontend runs on port 5173 while
// this API runs on 5000, so we must allow it explicitly.
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true, // allow cookies / auth headers
  })
);

// Parses an incoming JSON body and puts the result in req.body.
app.use(express.json());

// Parses HTML form submissions (key=value&key=value) into req.body.
app.use(express.urlencoded({ extended: true }));

// A tiny request logger, only in development, so you can see traffic.
if (process.env.NODE_ENV !== "production") {
  app.use((req, res, next) => {
    console.log(`${req.method} ${req.originalUrl}`);
    next();
  });
}

// ---------------------------------------------------------------
// 7) Routes
// ---------------------------------------------------------------

// Health check - open http://localhost:5000/ to confirm the API is alive.
app.get("/", (req, res) => {
  res.json({ success: true, message: "Job Portal API is running 🚀" });
});

app.use("/api/auth", authRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/applications", applicationRoutes);

// ---------------------------------------------------------------
// 8) Error handling (must be registered AFTER the routes)
// ---------------------------------------------------------------
app.use(notFound); // nothing matched -> 404 JSON
app.use(errorHandler); // something threw -> clean JSON error

// ---------------------------------------------------------------
// 9) Start listening
// ---------------------------------------------------------------
const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(
    `🚀 Server running in ${process.env.NODE_ENV || "development"} mode on http://localhost:${PORT}`
  );
});

// Safety net: if a promise rejects and nobody caught it, log it and shut
// down cleanly instead of leaving the process in a broken state.
process.on("unhandledRejection", (err) => {
  console.error(`❌ Unhandled rejection: ${err.message}`);
  server.close(() => process.exit(1));
});
