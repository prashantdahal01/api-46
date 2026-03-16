const authService = require("../modules/auth/auth.service");
const jwt = require("jsonwebtoken");

const checkLogin = (allowedRoles = []) => {
  return async (req, res, next) => {
    try {
      let token = req.headers['authorization'];
      if (!token) {
        return res.status(401).json({
          message: "Unauthorized access",
          status: "UNAUTHORIZED"
        });
      }

      token = token.replace("Bearer ", "").trim();
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      if (!payload || !payload.sub) {
        return res.status(401).json({
          message: "Invalid token",
          status: "UNAUTHORIZED"
        });
      }

      const sessionData = await authService.getSessionByFilter({ "token.access": token });
      if (!sessionData) {
        return res.status(401).json({
          message: "Session not found or expired",
          status: "UNAUTHORIZED"
        });
      }

      req.user = sessionData.user;
      req.loggedInUser = sessionData.user; // legacy consumers expect this alias

      if (allowedRoles.length && !allowedRoles.includes(req.user.role)) {
        return res.status(403).json({
          message: "Forbidden: Insufficient permissions",
          status: "FORBIDDEN"
        });
      }

      next();
    } catch (exception) {
      return res.status(exception.name === 'TokenExpiredError' ? 401 : 500).json({
        message: exception.name === 'TokenExpiredError' ? "Token has expired" : "Something went wrong",
        status: exception.name === 'TokenExpiredError' ? "TOKEN_EXPIRED" : "INTERNAL_SERVER_ERROR"
      });
    }
  };
};



module.exports = checkLogin;
