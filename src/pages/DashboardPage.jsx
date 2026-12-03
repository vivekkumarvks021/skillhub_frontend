import { useCurrentUser } from "@/hooks/useCurrentUser";

import AdminDashboard from "@/pages/admin/AdminDashboard";
import DeveloperDashboard from "@/pages/developer/DeveloperDashboard";
import EmployerDashboard from "@/pages/employer/EmployerDashboard";

const DASHBOARD_COMPONENTS = {
  admin: AdminDashboard,
  developer: DeveloperDashboard,
  employer: EmployerDashboard,
};

export default function DashboardPage() {
  const { data: user, isLoading, isError } = useCurrentUser();

  if (isLoading) {
    return <p>Loading dashboard...</p>;
  }

  if (isError || !user) {
    return <p>Unable to load dashboard.</p>;
  }

  const DashboardComponent = DASHBOARD_COMPONENTS[user.role];

  if (!DashboardComponent) {
    return <p>Dashboard is not available for this role.</p>;
  }

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Welcome, {user.name}
        </h1>

        <p className="text-sm text-muted-foreground">
          Manage your SkillHub workspace.
        </p>
      </div>

      <DashboardComponent user={user} />
    </section>
  );
}
