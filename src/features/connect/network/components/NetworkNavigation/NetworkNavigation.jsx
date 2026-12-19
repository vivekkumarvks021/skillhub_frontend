import { NavLink } from "react-router-dom";
import { Search, Inbox, Users, ShieldBan } from "lucide-react";

import { cn } from "@/lib/utils";

const navigationItems = [
  { label: "Discover", path: "people", icon: Search },
  { label: "Invitations", path: "invitations", icon: Inbox },
  { label: "Connections", path: "connections", icon: Users },
  { label: "Blocked", path: "blocked", icon: ShieldBan },
];

const NetworkNavigation = () => {
  return (
    <nav className="flex gap-4 overflow-x-auto border-b">
      {navigationItems.map(({ label, path, icon: Icon }) => (
        <NavLink
          key={path}
          to={path}
          className={({ isActive }) =>
            cn(
              "flex shrink-0 items-center gap-2 border-b-2 px-3 py-3 text-sm font-medium transition-colors",
              isActive
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )
          }
        >
          <Icon className="h-4 w-4" />
          {label}
        </NavLink>
      ))}
    </nav>
  );
};

export default NetworkNavigation;
