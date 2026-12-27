const jwt = require("jsonwebtoken");

// Access token: the bearer credential the API checks on each request (Authorization header). Lifetime comes from JWT_EXPIRES_IN.
function signAccessToken(payload) {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d"
  });
}

// Refresh token: only used to obtain a new session. Signed with JWT_REFRESH_SECRET when set, so a leaked access secret cannot forge
// refresh tokens; falls back to JWT_SECRET. The server stores only its SHA-256 hash (see auth.controller.js).
function signRefreshToken(payload) {
  return jwt.sign(payload, process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "7d"
  });
}

function verifyAccessToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET);
}

function verifyRefreshToken(token) {
  return jwt.verify(token, process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET);
}

// Backward-compatible aliases.
const signToken = signAccessToken;
const verifyToken = verifyAccessToken;

module.exports = {
  signToken,
  verifyToken,
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken
};
