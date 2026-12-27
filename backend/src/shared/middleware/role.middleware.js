const { sendError } = require("../utils/api-response");

// Coarse gate: the caller's role must be one of `roles`. Must run after authMiddleware (it reads req.user).
// Responds 403, not 401, because the identity is known but not allowed.
function allowRoles(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return sendError(res, { statusCode: 403, message: "Forbidden: insufficient permissions" });
    }
    return next();
  };
}

module.exports = allowRoles;
