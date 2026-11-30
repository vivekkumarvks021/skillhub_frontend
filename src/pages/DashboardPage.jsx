import { Navigate, NavLink, Route, Routes } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { dashboardModules } from "../config/dashboardModules";
import withModulePermission from "../hoc/withModulePermission";
import { useLogout } from "../hooks/useLogout";

function DashboardModule({ user, module }) {
  return (
    <section>
      <h1 className="text-2xl font-semibold">{module.label}</h1>

      {module.path === "" && (
        <p className="mt-2 text-slate-600">Welcome, {user.name}</p>
      )}

      {module.path === "profile" && (
        <dl className="mt-5 grid gap-4">
          <div>
            <dt className="text-sm text-slate-600">Name</dt>
            <dd>{user.name}</dd>
          </div>

          <div>
            <dt className="text-sm text-slate-600">Email</dt>
            <dd>{user.email}</dd>
          </div>
        </dl>
      )}
    </section>
  );
}

const ProtectedModule = withModulePermission(DashboardModule);

export default function DashboardPage({ user }) {
  const logout = useLogout();

  const visibleModules = dashboardModules.filter((module) =>
    module.roles.includes(user.role),
  );

  return (
    <div className="min-h-dvh bg-slate-50 text-slate-950">
      <header className="flex items-center justify-between gap-4 border-b bg-white px-5 py-4">
        <span className="text-xl font-bold text-indigo-950">SkillHub</span>

        <Button
          type="button"
          variant="outline"
          disabled={logout.isPending}
          onClick={() => logout.mutate()}
        >
          {logout.isPending ? "Logging out…" : "Logout"}
        </Button>
      </header>

      {logout.isError && (
        <p role="alert" className="px-5 py-2 text-sm text-red-700">
          Logout failed. Please try again.
        </p>
      )}

      <div className="mx-auto grid max-w-7xl md:grid-cols-[220px_1fr]">
        <nav
          aria-label="Dashboard navigation"
          className="flex flex-wrap gap-1 border-b p-4 md:flex-col md:border-r md:border-b-0"
        >
          {visibleModules.map(({ path, label }) => (
            <NavLink
              key={path}
              to={path ? `/dashboard/${path}` : "/dashboard"}
              end
              className={({ isActive }) =>
                `rounded-md px-3 py-2 text-sm font-medium ${
                  isActive
                    ? "bg-indigo-100 text-indigo-900"
                    : "text-slate-600 hover:bg-slate-100"
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>

        <main className="min-w-0 p-5 md:p-8">
          {visibleModules.length === 0 ? (
            <p role="alert">No dashboard is available for this account role.</p>
          ) : (
            <Routes>
              {dashboardModules.map((module) => {
                const element = <ProtectedModule user={user} module={module} />;

                if (module.path === "") {
                  return <Route key="overview" index element={element} />;
                }

                return (
                  <Route
                    key={module.path}
                    path={module.path}
                    element={element}
                  />
                );
              })}

              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          )}
        </main>
      </div>
    </div>
  );
}
