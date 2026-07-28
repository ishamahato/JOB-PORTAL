const express = require("express");

// Create a mini router that we later mount at /api/auth in server.js
const router = express.Router();

const {
  register,
  login,
  getMe,
  updateProfile,
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");

// POST /api/auth/register  -> create an account
router.post("/register", register);

// POST /api/auth/login     -> get a JWT token
router.post("/login", login);

// GET  /api/auth/me        -> who am I? (needs a token)
router.get("/me", protect, getMe);

// PUT  /api/auth/profile   -> edit my own profile (needs a token)
router.put("/profile", protect, updateProfile);

module.exports = router;
