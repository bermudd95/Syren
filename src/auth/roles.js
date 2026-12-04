/**
 * Role helpers for Syren.
 *
 * Preferred custom claims (Firebase):
 *   { admin: true }           → admin
 *   { role: "admin"|"guard"|"client" }
 *
 * Users without a role claim default to "client".
 */

export const ROLES = {
  ADMIN: "admin",
  GUARD: "guard",
  CLIENT: "client",
};

export function roleFromClaims(claims = {}) {
  if (claims.admin === true || claims.role === ROLES.ADMIN) {
    return ROLES.ADMIN;
  }
  if (claims.role === ROLES.GUARD) {
    return ROLES.GUARD;
  }
  if (claims.role === ROLES.CLIENT) {
    return ROLES.CLIENT;
  }
  return ROLES.CLIENT;
}

export function homePathForRole(role) {
  switch (role) {
    case ROLES.ADMIN:
      return "/admin/requests";
    case ROLES.GUARD:
      return "/guard/dashboard";
    case ROLES.CLIENT:
    default:
      return "/";
  }
}

export function loginPathForRole(role) {
  switch (role) {
    case ROLES.ADMIN:
      return "/login/admin";
    case ROLES.GUARD:
      return "/login/guard";
    case ROLES.CLIENT:
    default:
      return "/login/client";
  }
}
