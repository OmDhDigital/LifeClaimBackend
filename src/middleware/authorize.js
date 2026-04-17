const logger = require('../config/logConfig');

function authorize(...allowedRoles) {
  return (req, res, next) => {
    const userRoles = req.user?.roles || [];
    const hasRole = allowedRoles.some((role) => userRoles.includes(role));

    if (!hasRole) {
      logger.warn(`Access denied for user ${req.user?.username} with roles ${JSON.stringify(userRoles)}`);
      return res.status(403).json({ message: 'Forbidden: insufficient permissions' });
    }

    next();
  };
}

module.exports = authorize;
