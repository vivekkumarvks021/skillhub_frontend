import { UsersRound, BriefcaseBusiness, TrendingUp } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

export default function ConnectRightSidebar() {
  return (
    <aside className="space-y-4">
      <Card>
        <CardContent className="space-y-3">
          <div className="flex items-center gap-2">
            <UsersRound className="size-5 text-indigo-600" />

            <h3 className="text-sm font-semibold">People you may know</h3>
          </div>

          <p className="text-sm leading-relaxed text-slate-500">
            Professional connection suggestions will appear here.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-3">
          <div className="flex items-center gap-2">
            <BriefcaseBusiness className="size-5 text-indigo-600" />

            <h3 className="text-sm font-semibold">Career Opportunities</h3>
          </div>

          <p className="text-sm leading-relaxed text-slate-500">
            Discover relevant professional opportunities.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-3">
          <div className="flex items-center gap-2">
            <TrendingUp className="size-5 text-indigo-600" />

            <h3 className="text-sm font-semibold">Trending Topics</h3>
          </div>

          <p className="text-sm leading-relaxed text-slate-500">
            Discover trending discussions in your network.
          </p>
        </CardContent>
      </Card>
    </aside>
  );
}
