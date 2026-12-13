import { Outlet } from "react-router-dom";
import ConnectNavigation from "../components/ConnectNavigation";

export default function ConnectLayout() {
  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">SkillHub Connect</h1>

        <p className="mt-1 text-sm text-slate-500">
          Connect. Collaborate. Grow.
        </p>
      </div>

      <ConnectNavigation />

      <section className="min-w-0">
        <Outlet />
      </section>
    </div>
  );
}
