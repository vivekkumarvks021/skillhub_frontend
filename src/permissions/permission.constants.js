export const PERMISSIONS = Object.freeze({
  // Common permissions
  DASHBOARD_VIEW: "dashboard:view",
  PROFILE_VIEW: "profile:view",
  PROFILE_UPDATE: "profile:update",

  // Admin permissions
  USERS_VIEW: "users:view",
  ANALYTICS_VIEW: "analytics:view",

  // Product permissions
  PRODUCT_VIEW: "products:view",
  PRODUCT_CREATE: "products:create",
  PRODUCT_UPDATE: "products:update",
  PRODUCT_DELETE: "products:delete",

  // Category permissions
  CATEGORY_VIEW: "categories:view",
  CATEGORY_CREATE: "categories:create",
  CATEGORY_UPDATE: "categories:update",
  CATEGORY_DELETE: "categories:delete",

  // Marketplace permissions
  MARKETPLACE_VIEW: "marketplace:view",
  CART_MANAGE: "cart:manage",
  WISHLIST_MANAGE: "wishlist:manage",

  // Order permissions
  ORDER_CREATE: "orders:create",
  ORDER_VIEW_OWN: "orders:view-own",
  ORDER_VIEW_ALL: "orders:view-all",

  // Employer permissions
  EMPLOYERS_VIEW: "employers:view",
  COMPANY_VIEW: "company:view",
  COMPANY_UPDATE: "company:update",

  // Verification permissions
  VERIFICATION_VIEW: "verification:view",
  VERIFICATION_RESUBMIT: "verification:resubmit",
  VERIFICATION_APPROVE: "verification:approve",
  VERIFICATION_REJECT: "verification:reject",

  // Job permissions
  JOB_CREATE: "jobs:create",
  JOB_VIEW: "jobs:view",
  JOB_UPDATE: "jobs:update",
  JOB_DELETE: "jobs:delete",
  JOB_APPLY: "jobs:apply",

  // Candidate permissions
  CANDIDATE_VIEW: "candidates:view",
  CANDIDATE_MANAGE: "candidates:manage",

  // Project permissions
  PROJECT_VIEW: "projects:view",
});
