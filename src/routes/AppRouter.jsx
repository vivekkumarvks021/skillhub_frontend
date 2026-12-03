import { Navigate, Route, Routes } from "react-router-dom";

import { dashboardModules } from "@/config/dashboardModules";
import DashboardLayout from "@/layouts/DashboardLayout";
import LoginPage from "@/pages/LoginPage";
import SignupPage from "@/pages/SignupPage";
import ProductDetailsPage from "@/pages/ProductDetailsPage";
import GuestRoute from "./GuestRoute";
import ModuleGuard from "./ModuleGuard";
import ProtectedRoute from "./ProtectedRoute";
import CheckoutPage from "@/pages/CheckoutPage";
import BuyNowCheckoutPage from "@/pages/BuyNowCheckoutPage";
import EmployerRegisterPage from "@/pages/employer/EmployerRegisterPage";

function renderModuleRoute(module) {
  const { id, path, component: Page } = module;

  const element = (
    <ModuleGuard module={module}>
      <Page />
    </ModuleGuard>
  );

  if (path === "") {
    return <Route key={id} index element={element} />;
  }

  return <Route key={id} path={path} element={element} />;
}

const marketplaceModule = dashboardModules.find(
  (module) => module.path === "marketplace",
);

const cartModule = dashboardModules.find((module) => module.id === "cart");

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/employer/register" element={<EmployerRegisterPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardLayout />}>
          {dashboardModules.map(renderModuleRoute)}

          <Route
            path="checkout"
            element={
              <ModuleGuard module={cartModule}>
                <CheckoutPage />
              </ModuleGuard>
            }
          />

          <Route
            path="marketplace/:productId"
            element={
              <ModuleGuard module={marketplaceModule}>
                <ProductDetailsPage />
              </ModuleGuard>
            }
          />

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
