import { Suspense } from "react";
import { Outlet } from "react-router-dom";

import DashboardHeader from "@/features/dashboard/components/DashboardHeader";
import DashboardSidebar from "@/features/dashboard/components/DashboardSidebar";
import EmployerVerificationSync from "@/components/employer/EmployerVerificationSync";

export default function DashboardLayout() {
  return (
    <div className="min-h-dvh bg-slate-50 text-slate-950">
      <EmployerVerificationSync />
      <DashboardHeader />

      <div className="mx-auto grid max-w-7xl md:grid-cols-[220px_1fr]">
        <DashboardSidebar />

        <main className="min-w-0 p-5 md:p-8">
          <Suspense fallback={<p role="status">Loading module...</p>}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
