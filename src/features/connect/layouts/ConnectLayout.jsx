import { Outlet, useLocation } from "react-router-dom";

import ConnectNavigation from "../components/ConnectNavigation";

const CHAT_PATH = "/dashboard/connect/chat";

export default function ConnectLayout() {
  const { pathname } = useLocation();

  const isChatRoute =
    pathname === CHAT_PATH || pathname.startsWith(`${CHAT_PATH}/`);

  return (
    <div
      className={`
        mx-auto w-full max-w-[1440px]
        ${isChatRoute ? "flex h-full min-h-0 flex-col gap-5" : "space-y-5"}
      `}
    >
      {/* Connect Header */}
      <div className="shrink-0">
        <h1 className="text-2xl font-bold text-slate-900">SkillHub Connect</h1>

        <p className="mt-1 text-sm text-slate-500">
          Connect. Collaborate. Grow.
        </p>
      </div>

      {/* Connect Navigation */}
      <div className="shrink-0">
        <ConnectNavigation />
      </div>

      {/* Connect Page Content */}
      <section
        className={`
          min-w-0
          ${isChatRoute ? "flex min-h-0 flex-1 flex-col overflow-hidden" : ""}
        `}
      >
        <Outlet />
      </section>
    </div>
  );
}
