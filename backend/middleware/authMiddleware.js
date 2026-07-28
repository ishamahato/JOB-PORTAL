const jwt = require("jsonwebtoken");
const User = require("../models/User");

/**
 * protect
 * A gatekeeper for private routes.
 *
 * It reads the "Authorization: Bearer <token>" header, verifies the token,
 * loads the matching user from MongoDB, and attaches it to req.user.
 * Every controller after this can trust req.user exists.
 */
const protect = async (req, res, next) => {
  try {
    let token;

    // Look for a header that looks like: Authorization: Bearer eyJhbGciOi...
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      // Split on the space and keep the second part (the token itself).
      token = req.headers.authorization.split(" ")[1];
    }

    // No token at all -> user is not logged in.
    if (!token) {
      return res
        .status(401)
        .json({ success: false, message: "Not authorized, no token provided" });
    }

    // Verify the signature and expiry. Throws if the token is bad.
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // decoded.id is what we put inside the token in generateToken.js
    const user = await User.findById(decoded.id);

    // The token was valid but the user was deleted afterwards.
    if (!user) {
      return res
        .status(401)
        .json({ success: false, message: "User no longer exists" });
    }

    // Attach the user to the request so controllers can use it.
    req.user = user;

    next(); // pass control to the next middleware / controller
  } catch (error) {
    // jwt.verify throws for expired or tampered tokens.
    return res
      .status(401)
      .json({ success: false, message: "Not authorized, token failed" });
  }
};

/**
 * authorize
 * Role check. Use it AFTER protect.
 *
 * Example: router.post("/", protect, authorize("recruiter"), createJob)
 * -> only recruiters can reach createJob.
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    // protect() must have run first, otherwise req.user is undefined.
    if (!req.user) {
      return res
        .status(401)
        .json({ success: false, message: "Not authorized" });
    }

    // Is the logged-in user's role in the allowed list?
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. This action is only for: ${roles.join(", ")}`,
      });
    }

    next();
  };
};

module.exports = { protect, authorize };
