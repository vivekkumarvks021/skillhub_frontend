import { NavLink } from "react-router-dom";
import { useDashboardModules } from "@/hooks/useDashboardModules";
import { cn } from "@/lib/utils";

export default function DashboardSidebar({ onNavigate }) {
  const modules = useDashboardModules();

  return (
    <aside className="h-full overflow-y-auto border-r bg-white">
      <nav
        aria-label="Dashboard navigation"
        className="flex flex-col gap-1 p-4"
      >
        <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Workspace
        </p>

        {modules.map(({ id, path, label, icon: Icon }) => (
          <NavLink
            key={id}
            to={path ? `/dashboard/${path}` : "/dashboard"}
            end={!path}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5",
                "text-sm font-medium transition-colors",
                "focus-visible:outline-none focus-visible:ring-2",
                "focus-visible:ring-indigo-500",
                isActive
                  ? "bg-indigo-100 text-indigo-900"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
              )
            }
          >
            {Icon && <Icon className="size-5 shrink-0" aria-hidden="true" />}

            <span>{label}</span>
          </NavLink>
        ))}

        {modules.length === 0 && (
          <p className="px-3 py-2 text-sm text-slate-500">
            No modules available.
          </p>
        )}
      </nav>
    </aside>
  );
}
