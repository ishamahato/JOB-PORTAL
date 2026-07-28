const mongoose = require("mongoose");
const bcrypt = require("bcryptjs"); // used to hash + compare passwords

/**
 * User schema
 * One document = one person using the portal (a student OR a recruiter).
 */
const userSchema = new mongoose.Schema(
  {
    // Full name of the user
    name: {
      type: String,
      required: [true, "Name is required"], // must be provided
      trim: true, // removes spaces at start/end
      minlength: [2, "Name must be at least 2 characters"],
    },

    // Login email - must be unique across all users
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true, // no two users can share an email
      lowercase: true, // "ABC@x.com" is stored as "abc@x.com"
      trim: true,
      // A simple pattern check so obvious junk is rejected early
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email"],
    },

    // Hashed password (never the plain text one)
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
      select: false, // hides the field from normal queries for safety
    },

    // Decides what the user is allowed to do in the app
    role: {
      type: String,
      enum: {
        values: ["student", "recruiter"], // only these two values allowed
        message: "Role must be either student or recruiter",
      },
      default: "student",
    },

    // Optional contact number
    phone: {
      type: String,
      trim: true,
      default: "",
    },

    // Short "about me" text shown on the profile
    bio: {
      type: String,
      trim: true,
      maxlength: [500, "Bio cannot be longer than 500 characters"],
      default: "",
    },

    // List of skills, e.g. ["React", "Node.js"]
    skills: {
      type: [String], // an array of strings
      default: [],
    },
  },
  {
    // Mongoose adds createdAt and updatedAt fields automatically
    timestamps: true,
  }
);

/**
 * Pre-save hook.
 * Runs automatically right BEFORE a user document is saved.
 * Its job: replace the plain password with a hashed version.
 */
userSchema.pre("save", async function (next) {
  // If the password was not changed (e.g. user only edited their bio),
  // skip hashing - otherwise we would hash the already-hashed value.
  if (!this.isModified("password")) return next();

  // "salt" is random data that makes identical passwords hash differently.
  const salt = await bcrypt.genSalt(10);

  // Replace the plain password with the irreversible hash.
  this.password = await bcrypt.hash(this.password, salt);

  next(); // continue saving
});

/**
 * Instance method: user.matchPassword("mypassword")
 * Returns true if the given plain password matches the stored hash.
 */
userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

/**
 * Instance method: user.toSafeObject()
 * Returns the user data we are happy to send to the browser
 * (i.e. everything except the password hash).
 */
userSchema.methods.toSafeObject = function () {
  return {
    _id: this._id,
    name: this.name,
    email: this.email,
    role: this.role,
    phone: this.phone,
    bio: this.bio,
    skills: this.skills,
    createdAt: this.createdAt,
  };
};

// Create the model ("User" -> "users" collection) and export it.
module.exports = mongoose.model("User", userSchema);
