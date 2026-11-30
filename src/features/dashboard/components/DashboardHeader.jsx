import { Button } from "@/components/ui/button";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useLogout } from "@/hooks/useLogout";

export default function DashboardHeader() {
  const { data: user } = useCurrentUser();

  const { mutate: logout, isPending, isError } = useLogout();

  return (
    <header className="sticky top-0 z-40 border-b bg-white">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-5">
        {/* Brand */}
        <div className="flex items-center gap-2">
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
