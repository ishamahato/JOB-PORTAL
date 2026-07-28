const jwt = require("jsonwebtoken");

/**
 * generateToken
 * Creates a signed JWT that proves "this request belongs to user <id>".
 *
 * @param {string} userId - the MongoDB _id of the logged-in user
 * @returns {string} a JWT string
 */
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId }, // payload: the data stored inside the token
    process.env.JWT_SECRET, // secret key used to sign it (from .env)
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" } // auto-expiry
  );
};

module.exports = generateToken;
