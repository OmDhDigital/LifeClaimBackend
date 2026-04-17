const { getKeycloak } = require('./keycloak');
const logger = require('../config/logConfig');

const authenticate = (req, res, next) => {
  const keycloak = getKeycloak();
  const protect = keycloak.protect();

  protect(req, res, (err) => {
    if (err) return next(err);

    if (req.kauth && req.kauth.grant) {
      const token = req.kauth.grant.access_token;
      req.user = {
        userId: token.content.sub,
        username: token.content.preferred_username,
        roles: token.content.realm_access?.roles || [],
        email: token.content.email,
      };
    } else {
      logger.warn('req.kauth not found after authentication');
    }

    next();
  });
};

module.exports = { authenticate };
