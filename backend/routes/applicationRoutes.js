const express = require("express");
const router = express.Router();

const {
  applyToJob,
  getMyApplications,
  getJobApplicants,
  updateApplicationStatus,
  checkApplied,
} = require("../controllers/applicationController");

const { protect, authorize } = require("../middleware/authMiddleware");

// Every application route requires a logged-in user, so apply protect once
// here instead of repeating it on every line below.
router.use(protect);

// --- Student routes ---
// GET  /api/applications/my              -> my applied jobs
router.get("/my", authorize("student"), getMyApplications);

// GET  /api/applications/check/:jobId    -> did I already apply?
router.get("/check/:jobId", authorize("student"), checkApplied);

// --- Recruiter routes ---
// GET  /api/applications/job/:jobId      -> applicants for my job
router.get("/job/:jobId", authorize("recruiter"), getJobApplicants);

// PUT  /api/applications/:id/status      -> accept / reject an applicant
router.put("/:id/status", authorize("recruiter"), updateApplicationStatus);

// --- Student apply (kept last because "/:jobId" is the loosest pattern) ---
// POST /api/applications/:jobId
router.post("/:jobId", authorize("student"), applyToJob);

module.exports = router;
