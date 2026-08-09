// src/middleware/tenantMiddleware.js
// ----------------------------------------------------------------------------
// Resolves which mall the current request is scoped to and attaches it as
// `req.mallId` - the ONE field every tenant-sensitive repository/controller
// query filters on (see docs/architecture/overview.md §3). Must run after
// `protect` (needs req.user).
//
// Resolution order:
//   1. Staff (employee/manager/admin/organization_admin) - their own
//      `user.mallId`. They cannot see another mall's data by changing a
//      header; this is deliberately NOT reader from client input for staff.
//   2. platform_admin - may operate across malls, so an explicit
//      `x-mall-id` header selects which mall's data to view. Falls through
//      to no scoping (see all malls) if omitted, for platform-wide screens.
//   3. customer - no single mallId (they can browse any mall's availability);
//      routes that need a specific mall for a customer read it from a route
//      param or query string instead (e.g. GET /api/v1/parking?mallId=...).
function resolveTenant(req, res, next) {
  const role = req.user?.role;

  if (['employee', 'manager', 'admin', 'organization_admin'].includes(role)) {
    req.mallId = req.user.mallId ? String(req.user.mallId) : null;
  } else if (role === 'platform_admin') {
    req.mallId = req.headers['x-mall-id'] || null;
  } else {
    req.mallId = req.query.mallId || null;
  }

  next();
}

module.exports = { resolveTenant };
