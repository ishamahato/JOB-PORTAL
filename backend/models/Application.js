const mongoose = require("mongoose");

/**
 * Application schema
 * One document = one student applying to one job.
 */
const applicationSchema = new mongoose.Schema(
  {
    // Which job is being applied to
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job", // link to the Job model
      required: true,
    },

    // Which student applied
    applicant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // link to the User model
      required: true,
    },

    // Where the application currently stands.
    // The recruiter can move it from "pending" to accepted/rejected.
    status: {
      type: String,
      enum: {
        values: ["pending", "reviewed", "accepted", "rejected"],
        message: "{VALUE} is not a valid application status",
      },
      default: "pending",
    },
  },
  {
    timestamps: true, // createdAt tells us when they applied
  }
);

/**
 * Compound unique index.
 * The pair (job + applicant) must be unique, so MongoDB itself
 * refuses a second application from the same student to the same job.
 * This is our database-level guard against duplicates.
 */
applicationSchema.index({ job: 1, applicant: 1 }, { unique: true });

module.exports = mongoose.model("Application", applicationSchema);
