import { Link } from "react-router-dom";
import {
  Globe,
  Lock,
  House,
  UsersRound,
  BriefcaseBusiness,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

const quickLinks = [
  {
    label: "Your Feed",
    path: "/dashboard/connect",
    icon: House,
  },
  {
    label: "My Network",
    path: "/dashboard/connect/network",
    icon: UsersRound,
  },
  {
    label: "Jobs",
    path: "/dashboard/connect/jobs",
    icon: BriefcaseBusiness,
  },
];

export default function ProfileRightSidebar({ profile }) {
  const isPublic = profile.isPublic;

  return (
    <aside className="space-y-4">
      {/* Profile Visibility */}
      <Card>
        <CardContent className="space-y-3">
          <h3 className="font-semibold text-slate-900">Profile Visibility</h3>

          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-indigo-50 p-2">
              {isPublic ? (
                <Globe className="size-5 text-indigo-600" />
              ) : (
                <Lock className="size-5 text-indigo-600" />
              )}
            </div>

            <div>
              <p className="text-sm font-medium">
                {isPublic ? "Public Profile" : "Private Profile"}
              </p>

              <p className="text-xs text-slate-500">
                {isPublic
                  ? "Visible to other SkillHub Connect users"
                  : "Your profile is hidden from other users"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Links */}
      <Card>
        <CardContent className="space-y-3">
          <h3 className="font-semibold text-slate-900">Quick Links</h3>

          <div className="flex flex-col gap-1">
            {quickLinks.map(({ label, path, icon: Icon }) => (
              <Link
                key={path}
                to={path}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-600 transition-colors hover:bg-indigo-50 hover:text-indigo-700"
              >
                <Icon className="size-4 shrink-0" />
                {label}
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>
    </aside>
  );
}
