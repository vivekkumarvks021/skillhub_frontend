import { NavLink } from "react-router-dom";

import {
  House,
  UsersRound,
  MessagesSquare,
  BriefcaseBusiness,
  UserRound,
} from "lucide-react";

import { cn } from "@/lib/utils";

const CONNECT_BASE_PATH = "/dashboard/connect";

// ==================== Navigation Configuration ====================

const navigation = [
  {
    id: "feed",
    label: "Feed",
    path: CONNECT_BASE_PATH,
    icon: House,
    end: true,
  },
  {
    id: "network",
    label: "My Network",
    path: `${CONNECT_BASE_PATH}/network`,
    icon: UsersRound,
  },
  {
    id: "chat",
    label: "Messaging",
    path: `${CONNECT_BASE_PATH}/chat`,
    icon: MessagesSquare,
  },
  {
    id: "jobs",
    label: "Jobs",
    path: `${CONNECT_BASE_PATH}/jobs`,
    icon: BriefcaseBusiness,
  },
  {
    id: "profile",
    label: "My Profile",
    path: `${CONNECT_BASE_PATH}/profile/me`,
    icon: UserRound,
  },
];

// ==================== Connect Navigation ====================

const ConnectNavigation = () => {
  return (
    <nav
      aria-label="SkillHub Connect navigation"
      className="flex items-center gap-2 overflow-x-auto border-b"
    >
      {navigation.map(({ id, label, path, icon: Icon, end }) => (
        <NavLink
          key={id}
          to={path}
          end={end}
          className={({ isActive }) =>
            cn(
              "flex shrink-0 items-center gap-2",
              "whitespace-nowrap px-4 py-3",
              "border-b-2 text-sm font-medium",
              "transition-colors",
              "focus-visible:outline-none",
              "focus-visible:ring-2",
              "focus-visible:ring-inset",
              "focus-visible:ring-indigo-500",
              isActive
                ? "border-indigo-600 text-indigo-600"
                : "border-transparent text-slate-500 hover:bg-slate-50 hover:text-slate-900",
            )
          }
        >
          <Icon className="size-5 shrink-0" aria-hidden="true" />

          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
};

export default ConnectNavigation;
