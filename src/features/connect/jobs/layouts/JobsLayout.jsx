import { NavLink, Outlet, Navigate } from "react-router-dom";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { cn } from "cn";

const JOB_NAVIGATION = {
  developer: [
    { label: "Browse Jobs", path: "browse" },
    { label: "Saved Jobs", path: "saved" },
    { label: "My Applications", path: "applications" },
  ],

  employer: [{ label: "Manage Jobs", path: "manage" }],
};

const JobsLayout = () => {
  const { data: user, isLoading } = useCurrentUser();

  const role = user?.role;

  if (isLoading) {
    return <div>Loading...</div>;
  }

  const navigation = JOB_NAVIGATION[role];

  if (!navigation) {
    return <Navigate to="/dashboard/forbidden" replace />;
  }

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold">Jobs</h1>

      <nav className="flex items-center gap-2 overflow-x-auto border-b">
        {navigation.map(({ label, path }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              cn(
                "whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium",
                isActive
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground",
              )
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>

      <Outlet context={{ role }} />
    </div>
  );
};

export default JobsLayout;
