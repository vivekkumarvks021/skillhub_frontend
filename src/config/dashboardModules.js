import { lazy } from "react";
import { ROLES } from "@/constants/roles";
import { PERMISSIONS as P } from "@/permissions/permission.constants";

// Dashboard
const DashboardPage = lazy(() => import("@/pages/DashBoardPage"));

// Profile
const ProfilePage = lazy(() => import("@/features/profile/pages/ProfilePage"));

// Developer
const ProjectsPage = lazy(
  () => import("@/features/developer/pages/ProjectsPage"),
);

// Admin
const AdminUserPage = lazy(() => import("@/pages/AdminUsersPage"));

const AdminCategoriesPage = lazy(() => import("@/pages/AdminCategoriesPage"));

const AdminProductsPage = lazy(() => import("@/pages/AdminProductsPage"));

const AdminAnalyticsPage = lazy(() => import("@/pages/AdminAnalyticsPage"));

// Marketplace
const MarketplacePage = lazy(() => import("@/pages/MarketplacePage"));

const CartPage = lazy(() => import("@/pages/CartPage"));

const MyOrdersPage = lazy(() => import("@/pages/MyOrdersPage"));

const MyWishlistPage = lazy(() => import("@/pages/MyWishlistPage"));

const AdminEmployersPage = lazy(() => import("@/pages/AdminEmployersPage"));

import ConnectPage from "@/pages/connect/ConnectPage";
import ConnectFeedPage from "@/pages/connect/ConnectFeedPage";
import ConnectNetworkPage from "@/pages/connect/ConnectNetworkPage";
import ConnectJobsPage from "@/pages/connect/ConnectJobsPage";

export const dashboardModules = [
  {
    id: "dashboard",
    path: "",
    label: "Dashboard",
    roles: [ROLES.ADMIN, ROLES.DEVELOPER, ROLES.EMPLOYER],
    permissions: [P.DASHBOARD_VIEW],
    component: DashboardPage,
  },
  {
    id: "profile",
    path: "profile",
    label: "Profile",
    roles: [ROLES.ADMIN, ROLES.DEVELOPER],
    permissions: [P.PROFILE_VIEW],
    component: ProfilePage,
  },
  {
    id: "users",
    path: "users",
    label: "Manage Users",
    roles: [ROLES.ADMIN],
    permissions: [P.USERS_VIEW],
    component: AdminUserPage,
  },
  {
    id: "projects",
    path: "projects",
    label: "My Projects",
    roles: [ROLES.DEVELOPER],
    permissions: [P.PROJECT_VIEW],
    component: ProjectsPage,
  },
  {
    id: "categories",
    path: "categories",
    label: "Categories",
    roles: [ROLES.ADMIN],
    permissions: [P.CATEGORY_VIEW],
    component: AdminCategoriesPage,
  },
  {
    id: "products",
    path: "products",
    label: "Products",
    roles: [ROLES.ADMIN],
    permissions: [P.PRODUCT_VIEW],
    component: AdminProductsPage,
  },
  {
    id: "marketplace",
    path: "marketplace",
    label: "Marketplace",
    roles: [ROLES.DEVELOPER],
    permissions: [P.MARKETPLACE_VIEW],
    component: MarketplacePage,
  },
  {
    id: "cart",
    label: "My cart",
    path: "cart",
    roles: [ROLES.DEVELOPER],
    permissions: [P.CART_MANAGE],
    component: CartPage,
  },
  {
    id: "orders",
    label: "My orders",
    path: "orders",
    roles: [ROLES.DEVELOPER, ROLES.ADMIN],
    permissions: [P.ORDER_VIEW_OWN, P.ORDER_VIEW_ALL],
    permissionMode: "any",
    component: MyOrdersPage,
  },
  {
    id: "wishlist",
    label: "My wishlist",
    path: "wishlist",
    roles: [ROLES.DEVELOPER],
    permissions: [P.WISHLIST_MANAGE],
    component: MyWishlistPage,
  },
  {
    id: "analytics",
    label: "Analytics",
    path: "analytics",
    roles: [ROLES.ADMIN],
    permissions: [P.ANALYTICS_VIEW],
    component: AdminAnalyticsPage,
  },
  {
    id: "employers",
    path: "employers",
    label: "Manage Employers",
    roles: [ROLES.ADMIN],
    permissions: [P.EMPLOYERS_VIEW],
    component: AdminEmployersPage,
  },
  {
    id: "connect",
    path: "connect",
    label: "SkillHub Connect",
    roles: [ROLES.DEVELOPER, ROLES.EMPLOYER],
    component: ConnectPage,
  },
];
