const mongoose = require("mongoose");

/**
 * Job schema
 * One document = one job opening created by a recruiter.
 */
const jobSchema = new mongoose.Schema(
  {
    // Job title, e.g. "Frontend Developer"
    title: {
      type: String,
      required: [true, "Job title is required"],
      trim: true,
      minlength: [2, "Title must be at least 2 characters"],
    },

    // Company name, e.g. "Google"
    company: {
      type: String,
      required: [true, "Company name is required"],
      trim: true,
    },

    // Where the job is based, e.g. "Bengaluru" or "Remote"
    location: {
      type: String,
      required: [true, "Location is required"],
      trim: true,
    },

    // Pay for the job. Stored as a Number so we can sort/filter by it later.
    salary: {
      type: Number,
      required: [true, "Salary is required"],
      min: [0, "Salary cannot be negative"],
    },

    // Employment type - restricted to a fixed list
    jobType: {
      type: String,
      required: [true, "Job type is required"],
      enum: {
        values: ["Full-time", "Part-time", "Internship", "Contract", "Remote"],
        message: "{VALUE} is not a supported job type",
      },
    },

    // Long text describing the role and requirements
    description: {
      type: String,
      required: [true, "Job description is required"],
      trim: true,
      minlength: [10, "Description must be at least 10 characters"],
    },

    // Which recruiter created this job.
    // We store only their _id and can "populate" the full user later.
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // points at the User model
      required: true,
    },
  },
  {
    timestamps: true, // adds createdAt / updatedAt
  }
);

/**
 * Text index.
 * Lets MongoDB search inside these three fields quickly,
 * which powers the student "search jobs" feature.
 */
jobSchema.index({ title: "text", company: "text", description: "text" });

module.exports = mongoose.model("Job", jobSchema);
