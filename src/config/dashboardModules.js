import { lazy } from "react";
import { ROLES } from "@/constants/roles";

const OverviewPage = lazy(
  () => import("@/features/dashboard/pages/OverviewPage"),
);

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

export const dashboardModules = [
  {
    id: "overview",
    path: "",
    label: "Overview",
    roles: [ROLES.ADMIN, ROLES.DEVELOPER],
    component: OverviewPage,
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
    roles: ["admin"],
    component: AdminCategoriesPage,
  },
  {
    id: "products",
    path: "products",
    label: "Products",
    roles: ["admin"],
    component: AdminProductsPage,
  },
  // Existing marketplace entry
  {
    id: "marketplace",
    path: "marketplace",
    label: "Marketplace",
    roles: ["developer"],
    component: MarketplacePage,
  },
  {
    id: "cart",
    label: "My cart",
    path: "cart",
    roles: ["developer"],
    component: CartPage,
  },
  {
    id: "orders",
    label: "My orders",
    path: "orders",
    roles: ["developer"],
    component: MyOrdersPage,
  },
];
