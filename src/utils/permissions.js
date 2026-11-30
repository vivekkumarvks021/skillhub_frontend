export function hasModulePermission(user, module) {
  if (!user || !module) {
    return false;
  }

  return module.roles?.includes(user.role) ?? false;
}
