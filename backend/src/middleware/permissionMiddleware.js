// src/middleware/permissionMiddleware.js
// ----------------------------------------------------------------------------
// requirePermission(...) is the permission-based sibling of the existing
// role-based roleMiddleware.authorize(...) (kept - see routes still using
// it for simple cases). Prefer this for anything that maps cleanly onto one
// of the named permissions in domain/permissions.js; it's what actually
// enforces §5's "never rely only on frontend authorization."

const { roleHasPermission } = require('../domain/permissions');
const AppError = require('../domain/AppError');

function requirePermission(...permissions) {
  return function checkPermission(req, res, next) {
    if (!req.user) {
      return next(new AppError('UNAUTHORIZED', 'Not authorized - no user on request', 401));
    }
    const allowed = permissions.some((p) => roleHasPermission(req.user.role, p));
    if (!allowed) {
      return next(
        new AppError(
          'FORBIDDEN',
          `Role '${req.user.role}' does not have permission: ${permissions.join(' or ')}`,
          403
        )
      );
    }
    next();
  };
}

module.exports = { requirePermission };
