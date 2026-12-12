import { Button } from "@/components/ui/button";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useLogout } from "@/hooks/useLogout";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";

export default function DashboardHeader({ isSidebarOpen, onToggleSidebar }) {
  const { data: user } = useCurrentUser();

  const { mutate: logout, isPending, isError } = useLogout();

  return (
    <header className="sticky top-0 z-40 shrink-0 border-b bg-white">
      <div className="flex min-h-16 w-full items-center justify-between gap-4 px-5">
        {/* Sidebar Toggle and Brand */}
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            type="button"
            onClick={onToggleSidebar}
            aria-expanded={isSidebarOpen}
            aria-controls="dashboard-sidebar"
            aria-label={isSidebarOpen ? "Close sidebar" : "Open sidebar"}
          >
            {isSidebarOpen ? (
              <PanelLeftClose className="h-5 w-5" />
            ) : (
              <PanelLeftOpen className="h-5 w-5" />
            )}
          </Button>

          <span className="text-xl font-bold text-indigo-950">SkillHub</span>
        </div>

        {/* User Information and Actions */}
        <div className="flex items-center gap-4">
          {user && (
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-slate-900">
                {user.name}
              </p>

              <p className="text-xs capitalize text-slate-500">{user.role}</p>
            </div>
          )}

          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={() => logout()}
          >
            {isPending ? "Logging out..." : "Logout"}
          </Button>
        </div>
      </div>

      {/* Logout Error */}
      {isError && (
        <div
          role="alert"
          className="border-t bg-red-50 px-5 py-2 text-sm text-red-700"
        >
          Unable to log out. Please try again.
        </div>
      )}
    </header>
  );
}
