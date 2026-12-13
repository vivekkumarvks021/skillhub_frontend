import { Navigate, Route, Routes } from "react-router-dom";

import { dashboardModules } from "@/config/dashboardModules";
import DashboardLayout from "@/layouts/DashboardLayout";
import LoginPage from "@/pages/LoginPage";
import SignupPage from "@/pages/SignupPage";
import ProductDetailsPage from "@/pages/ProductDetailsPage";
import CheckoutPage from "@/pages/CheckoutPage";
import BuyNowCheckoutPage from "@/pages/BuyNowCheckoutPage";
import EmployerRegisterPage from "@/pages/employer/EmployerRegisterPage";

import GuestRoute from "./GuestRoute";
import ModuleGuard from "./ModuleGuard";
import ProtectedRoute from "./ProtectedRoute";

// Render nested routes recursively
function renderChildRoute(route) {
  const { path, index, element, children } = route;

  if (index) {
    return <Route key="index" index element={element} />;
  }

  return (
    <Route key={path} path={path} element={element}>
      {children?.map(renderChildRoute)}
    </Route>
  );
}

// Render dashboard module routes
function renderModuleRoute(module) {
  const { id, path, component: Page, children } = module;

  const element = (
    <ModuleGuard module={module}>
      <Page />
    </ModuleGuard>
  );

  if (path === "") {
    return <Route key={id} index element={element} />;
  }

  return (
    <Route key={id} path={path} element={element}>
      {children?.map(renderChildRoute)}
    </Route>
  );
}

const marketplaceModule = dashboardModules.find(
  (module) => module.path === "marketplace",
);

const cartModule = dashboardModules.find((module) => module.id === "cart");

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      {/* Guest Routes */}
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />

        <Route path="/signup" element={<SignupPage />} />

        <Route path="/employer/register" element={<EmployerRegisterPage />} />
      </Route>

      {/* Protected Routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardLayout />}>
          {/* Dynamic Dashboard Modules */}
          {dashboardModules.map(renderModuleRoute)}

          {/* Checkout */}
          <Route
            path="checkout"
            element={
              <ModuleGuard module={cartModule}>
                <CheckoutPage />
              </ModuleGuard>
            }
          />

          {/* Product Details */}
          <Route
            path="marketplace/:productId"
            element={
              <ModuleGuard module={marketplaceModule}>
                <ProductDetailsPage />
              </ModuleGuard>
            }
          />

          {/* Buy Now Checkout */}
          <Route
            path="checkout/buy-now/:productId"
            element={
              <ModuleGuard module={marketplaceModule}>
                <BuyNowCheckoutPage />
              </ModuleGuard>
            }
          />

          <Route path="forbidden" element={<h1>403 - Access Denied</h1>} />

          <Route path="*" element={<h1>404 - Module Not Found</h1>} />
        </Route>
      </Route>

      <Route path="*" element={<h1>404 - Page Not Found</h1>} />
    </Routes>
  );
}
