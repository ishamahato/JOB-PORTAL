const Job = require("../models/Job");
const Application = require("../models/Application");

/**
 * @desc    Create a new job
 * @route   POST /api/jobs
 * @access  Private (recruiter only)
 */
const createJob = async (req, res, next) => {
  try {
    const { title, company, location, salary, jobType, description } = req.body;

    // Check every required field is present before touching the database.
    if (!title || !company || !location || !salary || !jobType || !description) {
      return res.status(400).json({
        success: false,
        message:
          "title, company, location, salary, jobType and description are all required",
      });
    }

    const job = await Job.create({
      title,
      company,
      location,
      salary: Number(salary), // form inputs arrive as strings
      jobType,
      description,
      postedBy: req.user._id, // the logged-in recruiter owns this job
    });

    res
      .status(201)
      .json({ success: true, message: "Job created successfully", job });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Browse / search all jobs (with filters + pagination)
 * @route   GET /api/jobs
 * @access  Public
 *
 * Supported query params:
 *   ?keyword=react      -> matches title, company or description
 *   ?location=remote    -> partial, case-insensitive match
 *   ?jobType=Full-time  -> exact match
 *   ?minSalary=50000    -> salary >= 50000
 *   ?page=2&limit=10    -> pagination
 *   ?sort=salary        -> "newest" (default) | "salary" | "salaryAsc"
 */
const getJobs = async (req, res, next) => {
  try {
    const { keyword, location, jobType, minSalary, sort } = req.query;

    // Build the MongoDB filter object piece by piece.
    const filter = {};

    if (keyword) {
      // $regex = "contains", $options: "i" = ignore upper/lower case.
      // $or = match if ANY of these fields contains the keyword.
      const rx = { $regex: escapeRegex(keyword), $options: "i" };
      filter.$or = [{ title: rx }, { company: rx }, { description: rx }];
    }

    if (location) {
      filter.location = { $regex: escapeRegex(location), $options: "i" };
    }

    if (jobType) {
      filter.jobType = jobType;
    }

    if (minSalary) {
      filter.salary = { $gte: Number(minSalary) }; // $gte = greater than or equal
    }

    // Pagination maths. Page 1 skips 0 items, page 2 skips <limit> items, etc.
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
    const skip = (page - 1) * limit;

    // Choose the sort order.
    let sortBy = { createdAt: -1 }; // newest first
    if (sort === "salary") sortBy = { salary: -1 }; // highest pay first
    if (sort === "salaryAsc") sortBy = { salary: 1 }; // lowest pay first

    // Run the search and the count at the same time for speed.
    const [jobs, total] = await Promise.all([
      Job.find(filter)
        .populate("postedBy", "name email") // swap the id for these two fields
        .sort(sortBy)
        .skip(skip)
        .limit(limit),
      Job.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      count: jobs.length,
      total,
      page,
      pages: Math.ceil(total / limit) || 1,
      jobs,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get one job by its id
 * @route   GET /api/jobs/:id
 * @access  Public
 */
const getJobById = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id).populate(
      "postedBy",
      "name email phone"
    );

    if (!job) {
      return res
        .status(404)
        .json({ success: false, message: "Job not found" });
    }

    res.status(200).json({ success: true, job });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Jobs created by the logged-in recruiter
 * @route   GET /api/jobs/my/jobs
 * @access  Private (recruiter only)
 */
const getMyJobs = async (req, res, next) => {
  try {
    // Only jobs whose postedBy matches me.
    const jobs = await Job.find({ postedBy: req.user._id }).sort({
      createdAt: -1,
    });

    // For each job, also count how many people applied - handy for the UI.
    const jobsWithCounts = await Promise.all(
      jobs.map(async (job) => {
        const applicationCount = await Application.countDocuments({
          job: job._id,
        });
        // toObject() converts the Mongoose document to a plain object
        // so we can safely add a new key to it.
        return { ...job.toObject(), applicationCount };
      })
    );

    res
      .status(200)
      .json({ success: true, count: jobsWithCounts.length, jobs: jobsWithCounts });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update one of my jobs
 * @route   PUT /api/jobs/:id
 * @access  Private (recruiter, owner only)
 */
const updateJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ success: false, message: "Job not found" });
    }

    // Ownership check: you may only edit your own job.
    // .equals() compares two Mongo ObjectIds correctly.
    if (!job.postedBy.equals(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "You can only update jobs you posted",
      });
    }

    // Whitelist of fields a recruiter is allowed to change.
    const allowed = [
      "title",
      "company",
      "location",
      "salary",
      "jobType",
      "description",
    ];

    allowed.forEach((field) => {
      if (req.body[field] !== undefined) {
        job[field] = field === "salary" ? Number(req.body[field]) : req.body[field];
      }
    });

    // .save() re-runs the schema validators.
    const updated = await job.save();

    res
      .status(200)
      .json({ success: true, message: "Job updated", job: updated });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete one of my jobs (and its applications)
 * @route   DELETE /api/jobs/:id
 * @access  Private (recruiter, owner only)
 */
const deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ success: false, message: "Job not found" });
    }

    if (!job.postedBy.equals(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "You can only delete jobs you posted",
      });
    }

    // Clean up: remove the applications that pointed at this job,
    // otherwise they would become orphans in the database.
    await Application.deleteMany({ job: job._id });
    await job.deleteOne();

    res.status(200).json({ success: true, message: "Job deleted" });
  } catch (error) {
    next(error);
  }
};

/**
 * Helper: make user input safe to use inside a regular expression.
 * Without this, a search for "c++" would crash the regex engine.
 */
function escapeRegex(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

module.exports = {
  createJob,
  getJobs,
  getJobById,
  getMyJobs,
  updateJob,
  deleteJob,
};
