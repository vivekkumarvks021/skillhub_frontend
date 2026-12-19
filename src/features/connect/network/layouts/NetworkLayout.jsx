import { Outlet } from "react-router-dom";

import NetworkNavigation from "../components/NetworkNavigation/NetworkNavigation";

const NetworkLayout = () => {
  return (
    <div className="min-w-0 space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">My Network</h1>

      <NetworkNavigation />

      <div className="min-w-0">
        <Outlet />
      </div>
    </div>
  );
};

export default NetworkLayout;
