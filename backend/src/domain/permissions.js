// src/domain/permissions.js
// ----------------------------------------------------------------------------
// Permission-based authorization (§5). A role is really just a named bundle
// of permissions - routes check the PERMISSION, never the role string
// directly, so re-bundling what a role can do later is a one-line change
// here instead of hunting down every `role === 'manager'` check in the codebase.
//
// Mapped onto the EXISTING stored roles (customer/employee/manager/admin)
// plus the two new tiers (organization_admin/platform_admin) added this
// phase - see models/User.js's comment for why the stored role set didn't
// change wholesale.

const PERMISSIONS = {
  PARKING_READ: 'parking.read',
  PARKING_WRITE: 'parking.write', // create/update floors, slots, zones
  PARKING_ASSIGN: 'parking.assign', // check a vehicle in / assign a slot
  PARKING_EXIT: 'parking.exit',
  RESERVATIONS_MANAGE: 'reservations.manage', // create/cancel any reservation, not just your own
  ANALYTICS_READ: 'analytics.read',
  USERS_MANAGE: 'users.manage',
  BILLING_MANAGE: 'billing.manage',
  SYSTEM_MANAGE: 'system.manage', // simulation control, feature flags, floor/mall CRUD
};

// customer: can read availability and manage their OWN reservations (that
// ownership check happens in the controller, not here - this table only
// decides which permission STRINGS a role has at all).
const ROLE_PERMISSIONS = {
  customer: [PERMISSIONS.PARKING_READ],
  employee: [PERMISSIONS.PARKING_READ, PERMISSIONS.PARKING_ASSIGN, PERMISSIONS.PARKING_EXIT],
  manager: [
    PERMISSIONS.PARKING_READ,
    PERMISSIONS.PARKING_WRITE,
    PERMISSIONS.PARKING_ASSIGN,
    PERMISSIONS.PARKING_EXIT,
    PERMISSIONS.RESERVATIONS_MANAGE,
    PERMISSIONS.ANALYTICS_READ,
    PERMISSIONS.SYSTEM_MANAGE,
  ],
  admin: [
    // organization-level admin for this phase - everything a manager has, plus users/billing
    PERMISSIONS.PARKING_READ,
    PERMISSIONS.PARKING_WRITE,
    PERMISSIONS.PARKING_ASSIGN,
    PERMISSIONS.PARKING_EXIT,
    PERMISSIONS.RESERVATIONS_MANAGE,
    PERMISSIONS.ANALYTICS_READ,
    PERMISSIONS.USERS_MANAGE,
    PERMISSIONS.BILLING_MANAGE,
    PERMISSIONS.SYSTEM_MANAGE,
  ],
  organization_admin: Object.values(PERMISSIONS),
  platform_admin: Object.values(PERMISSIONS),
};

function permissionsForRole(role) {
  return ROLE_PERMISSIONS[role] || [];
}

function roleHasPermission(role, permission) {
  return permissionsForRole(role).includes(permission);
}

module.exports = { PERMISSIONS, ROLE_PERMISSIONS, permissionsForRole, roleHasPermission };
