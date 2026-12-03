import { lazy } from "react";
import { ROLES } from "@/constants/roles";

const OverviewPage = lazy(
  () => import("@/features/dashboard/pages/OverviewPage"),
);

const DashboardPage = lazy(() => import("@/pages/DashBoardPage"));

const ProfilePage = lazy(() => import("@/features/profile/pages/ProfilePage"));
const UsersPage = lazy(() => import("@/features/admin/pages/UsersPage"));
const ProjectsPage = lazy(
  () => import("@/features/developer/pages/ProjectsPage"),
);
const AdminUserPage = lazy(() => import("@/pages/AdminUsersPage"));
const AdminCategoriesPage = lazy(() => import("@/pages/AdminCategoriesPage"));
const AdminProductsPage = lazy(() => import("@/pages/AdminProductsPage"));
const MarketplacePage = lazy(() => import("@/pages/MarketplacePage"));
const CartPage = lazy(() => import("@/pages/CartPage"));
const MyOrdersPage = lazy(() => import("@/pages/MyOrdersPage"));
const MyWishlistPage = lazy(() => import("@/pages/MyWishlistPage"));
const AdminAnalyticsPage = lazy(() => import("@/pages/AdminAnalyticsPage"));

export const dashboardModules = [
  {
    id: "dashboard",
    path: "",
    label: "Dashboard",
    roles: [ROLES.ADMIN, ROLES.DEVELOPER, ROLES.EMPLOYER],
    component: DashboardPage,
  },
  {
    id: "profile",
    path: "profile",
    label: "Profile",
    roles: [ROLES.ADMIN, ROLES.DEVELOPER],
    component: ProfilePage,
  },
  {
    id: "users",
    path: "users",
    label: "Manage Users",
    roles: [ROLES.ADMIN],
    component: AdminUserPage,
  },
  {
    id: "projects",
    path: "projects",
    label: "My Projects",
    roles: [ROLES.DEVELOPER],
    component: ProjectsPage,
  },
  {
    id: "categories",
    path: "categories",
    label: "Categories",
    roles: [ROLES.ADMIN],
    component: AdminCategoriesPage,
  },
  {
    id: "products",
    path: "products",
    label: "Products",
    roles: [ROLES.ADMIN],
    component: AdminProductsPage,
  },
  // Existing marketplace entry
  {
    id: "marketplace",
    path: "marketplace",
    label: "Marketplace",
    roles: [ROLES.DEVELOPER],
    component: MarketplacePage,
  },
  {
    id: "cart",
    label: "My cart",
    path: "cart",
    roles: [ROLES.DEVELOPER],
    component: CartPage,
  },
  {
    id: "orders",
    label: "My orders",
    path: "orders",
    roles: [ROLES.DEVELOPER, ROLES.ADMIN],
    component: MyOrdersPage,
  },
  {
    id: "wishlist",
    label: "My wishlist",
    path: "wishlist",
    roles: [ROLES.DEVELOPER],
    component: MyWishlistPage,
  },
  {
    id: "analytics",
    label: "Analytics",
    path: "analytics",
    roles: [ROLES.ADMIN],
    component: AdminAnalyticsPage,
  },
];
