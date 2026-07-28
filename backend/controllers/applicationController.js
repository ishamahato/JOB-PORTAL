const Application = require("../models/Application");
const Job = require("../models/Job");

/**
 * @desc    Apply to a job
 * @route   POST /api/applications/:jobId
 * @access  Private (student only)
 */
const applyToJob = async (req, res, next) => {
  try {
    const { jobId } = req.params;

    // 1) Does the job even exist?
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: "Job not found" });
    }

    // 2) Duplicate guard #1 - a friendly check before writing.
    const existing = await Application.findOne({
      job: jobId,
      applicant: req.user._id,
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: "You have already applied to this job",
      });
    }

    // 3) Create the application. status defaults to "pending".
    const application = await Application.create({
      job: jobId,
      applicant: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Application submitted successfully",
      application,
    });
  } catch (error) {
    // Duplicate guard #2 - the unique index in Application.js.
    // This catches the rare case where two requests arrive at the same moment
    // and both pass the check in step 2.
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "You have already applied to this job",
      });
    }
    next(error);
  }
};

/**
 * @desc    All jobs the logged-in student has applied to
 * @route   GET /api/applications/my
 * @access  Private (student only)
 */
const getMyApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({ applicant: req.user._id })
      // Nested populate: fill in the job, and inside that job fill in the recruiter.
      .populate({
        path: "job",
        populate: { path: "postedBy", select: "name email" },
      })
      .sort({ createdAt: -1 }); // most recent application first

    res
      .status(200)
      .json({ success: true, count: applications.length, applications });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    See everyone who applied to one of my jobs
 * @route   GET /api/applications/job/:jobId
 * @access  Private (recruiter, owner of the job)
 */
const getJobApplicants = async (req, res, next) => {
  try {
    const { jobId } = req.params;

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: "Job not found" });
    }

    // Ownership check - you cannot read another recruiter's applicants.
    if (!job.postedBy.equals(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "You can only view applicants for jobs you posted",
      });
    }

    const applications = await Application.find({ job: jobId })
      // Pull in the student's public details for the applicants table.
      .populate("applicant", "name email phone bio skills")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: applications.length,
      job: { _id: job._id, title: job.title, company: job.company },
      applications,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Change an application's status
 * @route   PUT /api/applications/:id/status
 * @access  Private (recruiter, owner of the job)
 */
const updateApplicationStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const allowed = ["pending", "reviewed", "accepted", "rejected"];

    if (!allowed.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `status must be one of: ${allowed.join(", ")}`,
      });
    }

    // We need the job to check ownership, so populate it.
    const application = await Application.findById(req.params.id).populate("job");

    if (!application) {
      return res
        .status(404)
        .json({ success: false, message: "Application not found" });
    }

    if (!application.job.postedBy.equals(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "You can only manage applications for your own jobs",
      });
    }

    application.status = status;
    await application.save();

    res
      .status(200)
      .json({ success: true, message: `Status set to ${status}`, application });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Has the logged-in student already applied to this job?
 * @route   GET /api/applications/check/:jobId
 * @access  Private (student only)
 *
 * The Job Details page calls this so it can show "Already applied"
 * instead of an Apply button.
 */
const checkApplied = async (req, res, next) => {
  try {
    const existing = await Application.findOne({
      job: req.params.jobId,
      applicant: req.user._id,
    });

    res.status(200).json({
      success: true,
      applied: Boolean(existing), // turn the document (or null) into true/false
      status: existing ? existing.status : null,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  applyToJob,
  getMyApplications,
  getJobApplicants,
  updateApplicationStatus,
  checkApplied,
};
