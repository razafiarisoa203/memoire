export const normalizeRoleOptions = (roles) =>
  (Array.isArray(roles) ? roles : [])
    .map((role) => {
      const source = typeof role === "string" ? { role_name: role } : role || {};
      const value =
        source.role_slug ||
        source.slug ||
        source.role_id ||
        source.id ||
        source.role_name ||
        source.name;
      if (value === undefined || value === null) return null;

      const label = source.role_name || source.name || source.role_slug || source.slug || String(value);
      const codeSource = source.role_slug || source.slug || source.role_name || source.name || value;
      const code = String(codeSource)
        .trim()
        .toUpperCase()
        .replace(/^ROLE[_ -]/, "")
        .replace(/[^A-Z0-9]+/g, "_")
        .replace(/^_|_$/g, "");

      return { value: String(value), label: String(label), code };
    })
    .filter(Boolean);

export const getUserRoleValue = (user, roleOptions) => {
  const role = user?.role;
  const candidates = [
    typeof role === "string" ? role : role?.role_slug,
    role?.slug,
    role?.role_id,
    role?.id,
    typeof role === "object" ? role?.role_name || role?.name : null,
    user?.role_slug,
    user?.role_name,
    user?.role_id,
  ].filter((value) => value !== undefined && value !== null && value !== "");

  for (const candidate of candidates) {
    const normalized = String(candidate).toLowerCase();
    const matched = roleOptions.find((option) =>
      option.value.toLowerCase() === normalized ||
      option.label.toLowerCase() === normalized ||
      option.code.toLowerCase() === normalized,
    );
    if (matched) return matched.value;
  }
  return String(candidates[0] || "");
};

export const isBdluRole = (value, roleOptions) =>
  roleOptions.find((option) => option.value === String(value))?.code === "BDLU" ||
  String(value).trim().toUpperCase() === "BDLU";
