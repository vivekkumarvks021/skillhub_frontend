import { Routes, Route, Navigate } from "react-router-dom";

import LoginPage from "@/pages/LoginPage";
import DashboardLayout from "@/layouts/DashboardLayout";
import { dashboardModules } from "@/config/dashboardModules";

import ProtectedRoute from "./ProtectedRoute";
import GuestRoute from "./GuestRoute";
import ModuleGuard from "./ModuleGuard";

export default function AppRouter() {
  return (
    <Routes>
      {/* Guest Routes */}
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>

      {/* Protected Routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardLayout />}>
          {dashboardModules.map((module) => {
            const Component = module.component;

            const element = (
              <ModuleGuard module={module}>
                <Component />
              </ModuleGuard>
            );

            return module.path === "" ? (
              <Route key={module.id} index element={element} />
            ) : (
              <Route key={module.id} path={module.path} element={element} />
            );
          })}

          <Route path="forbidden" element={<h1>403 - Access Denied</h1>} />

          <Route path="*" element={<h1>404 - Module Not Found</h1>} />
        </Route>
      </Route>

      {/* Default Route */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      {/* Not Found */}
      <Route path="*" element={<h1>404 - Page Not Found</h1>} />
    </Routes>
  );
}
