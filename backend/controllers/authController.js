const User = require("../models/User");
const generateToken = require("../utils/generateToken");

/**
 * @desc    Register a new user (student or recruiter)
 * @route   POST /api/auth/register
 * @access  Public
 */
const register = async (req, res, next) => {
  try {
    // Pull the fields we care about out of the request body.
    const { name, email, password, role, phone, bio, skills } = req.body;

    // Basic guard so we fail fast with a friendly message.
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required",
      });
    }

    // Is this email already taken?
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res
        .status(400)
        .json({ success: false, message: "Email is already registered" });
    }

    // Create the user. The pre-save hook in User.js hashes the password.
    const user = await User.create({
      name,
      email,
      password,
      role: role === "recruiter" ? "recruiter" : "student", // never trust raw input
      phone: phone || "",
      bio: bio || "",
      // Accept either an array or a comma separated string from the client.
      skills: normalizeSkills(skills),
    });

    // 201 = Created. Send back the safe user + a fresh login token.
    res.status(201).json({
      success: true,
      message: "Registration successful",
      user: user.toSafeObject(),
      token: generateToken(user._id),
    });
  } catch (error) {
    next(error); // hand it to errorHandler
  }
};

/**
 * @desc    Log an existing user in
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Email and password are required" });
    }

    // password has select:false in the schema, so we ask for it explicitly.
    const user = await User.findOne({ email: email.toLowerCase() }).select(
      "+password"
    );

    // Same vague message for "no such user" and "wrong password" so attackers
    // cannot discover which emails exist.
    if (!user || !(await user.matchPassword(password))) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid email or password" });
    }

    res.status(200).json({
      success: true,
      message: "Login successful",
      user: user.toSafeObject(),
      token: generateToken(user._id),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get the currently logged-in user
 * @route   GET /api/auth/me
 * @access  Private
 */
const getMe = async (req, res, next) => {
  try {
    // protect() already loaded the user for us.
    res.status(200).json({ success: true, user: req.user.toSafeObject() });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update the logged-in user's profile
 * @route   PUT /api/auth/profile
 * @access  Private
 */
const updateProfile = async (req, res, next) => {
  try {
    const user = req.user; // already a full Mongoose document

    // Only overwrite a field if the client actually sent it.
    if (req.body.name !== undefined) user.name = req.body.name;
    if (req.body.phone !== undefined) user.phone = req.body.phone;
    if (req.body.bio !== undefined) user.bio = req.body.bio;
    if (req.body.skills !== undefined)
      user.skills = normalizeSkills(req.body.skills);

    // Note: email and role are intentionally NOT editable here.
    const updated = await user.save();

    res.status(200).json({
      success: true,
      message: "Profile updated",
      user: updated.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Helper: turn "react, node" or ["react"," node"] into ["react","node"].
 */
function normalizeSkills(skills) {
  if (!skills) return [];
  const list = Array.isArray(skills) ? skills : String(skills).split(",");
  return list.map((s) => String(s).trim()).filter(Boolean);
}

module.exports = { register, login, getMe, updateProfile };
