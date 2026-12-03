import {
  ROLE_PERMISSIONS,
  EMPLOYER_VERIFICATION_PERMISSIONS,
} from "./permission.config";

export const getUserPermissions = ({ role, verificationStatus } = {}) => {
  if (!role) return [];

  const rolePermissions = Object.hasOwn(ROLE_PERMISSIONS, role)
    ? ROLE_PERMISSIONS[role]
    : [];

  if (role !== "employer") {
    return [...rolePermissions];
  }

  const verificationPermissions = Object.hasOwn(
    EMPLOYER_VERIFICATION_PERMISSIONS,
    verificationStatus,
  )
    ? EMPLOYER_VERIFICATION_PERMISSIONS[verificationStatus]
    : [];

  return [...new Set([...rolePermissions, ...verificationPermissions])];
};

export const hasPermission = (userPermissions = [], permission) => {
  if (!permission) return false;

  return userPermissions.includes(permission);
};

export const hasAllPermissions = (
  userPermissions = [],
  requiredPermissions = [],
) => {
  if (!requiredPermissions.length) return false;

  return requiredPermissions.every((permission) =>
    hasPermission(userPermissions, permission),
  );
};

export const hasAnyPermission = (
  userPermissions = [],
  requiredPermissions = [],
) => {
  if (!requiredPermissions.length) return false;

  return requiredPermissions.some((permission) =>
    hasPermission(userPermissions, permission),
  );
};
