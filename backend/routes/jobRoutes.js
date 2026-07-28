const express = require("express");
const router = express.Router();

const {
  createJob,
  getJobs,
  getJobById,
  getMyJobs,
  updateJob,
  deleteJob,
} = require("../controllers/jobController");

const { protect, authorize } = require("../middleware/authMiddleware");

/**
 * IMPORTANT ORDER NOTE
 * "/my/jobs" is declared BEFORE "/:id".
 * Express checks routes top to bottom, so if "/:id" came first it would
 * treat the word "my" as an id and try to find a job with _id = "my".
 */
router.get("/my/jobs", protect, authorize("recruiter"), getMyJobs);

// Public browsing + searching
router.get("/", getJobs);
router.get("/:id", getJobById);

// Recruiter-only writing
router.post("/", protect, authorize("recruiter"), createJob);
router.put("/:id", protect, authorize("recruiter"), updateJob);
router.delete("/:id", protect, authorize("recruiter"), deleteJob);

module.exports = router;
