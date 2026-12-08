const SUPER_ADMIN_ROLES = new Set([
  "superadmin",
  "super-admin",
  "super_admin",
  "super admin",
]);

const getRoleNames = (user) => {
  const entries = [
    ...(Array.isArray(user?.roles) ? user.roles : user?.roles ? [user.roles] : []),
    ...(Array.isArray(user?.appUserRoles) ? user.appUserRoles : []),
    ...(Array.isArray(user?.userRoles) ? user.userRoles : []),
    ...(user?.role ? [user.role] : []),
    ...(user?.role_slug ? [user.role_slug] : []),
    ...(user?.role_name ? [user.role_name] : []),
  ];

  return entries
    .map((entry) => {
      const role = entry?.role || entry;
      const value = role?.role_slug || role?.role_name || role?.name || role;
      return typeof value === "string"
        ? value.trim().toLowerCase().replace(/^role[_ -]/, "")
        : "";
    })
    .filter(Boolean);
};

export const isSuperAdmin = (user) =>
  getRoleNames(user).some((role) => SUPER_ADMIN_ROLES.has(role));

export const hasAdminRole = (user) => getRoleNames(user).includes("admin");

export const isBdlu = (user) => getRoleNames(user).includes("bdlu");

export const isAdmin = (user) =>
  isSuperAdmin(user) || hasAdminRole(user);
