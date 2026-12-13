import { Building2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

import { formatProfileDate } from "@/features/connect/utils/formatProfileDate";

const ProfileExperience = ({ experience = [] }) => {
  return (
    <Card>
      <CardContent className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">Experience</h2>

        {experience.length === 0 ? (
          <p className="text-sm text-slate-500">
            No work experience added yet.
          </p>
        ) : (
          <div className="divide-y">
            {experience.map((item) => (
              <div
                key={item._id}
                className="flex items-start gap-3 py-4 first:pt-0 last:pb-0"
              >
                {/* Company Icon */}
                <div className="shrink-0 rounded-lg bg-slate-100 p-3">
                  <Building2 className="size-6 text-slate-600" />
                </div>

                {/* Experience Details */}
                <div className="min-w-0 flex-1 space-y-1">
                  <h3 className="break-words font-semibold text-slate-900">
                    {item.designation}
                  </h3>

                  <p className="text-sm capitalize text-slate-700">
                    {item.companyName} · {item.employmentType}
                  </p>

                  <p className="text-xs text-slate-500">
                    {formatProfileDate(item.startDate)}
                    {" – "}
                    {item.isCurrentlyWorking
                      ? "Present"
                      : formatProfileDate(item.endDate) || "Not specified"}
                  </p>

                  {item.location && (
                    <p className="text-xs text-slate-500">{item.location}</p>
                  )}

                  {item.description && (
                    <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-600">
                      {item.description}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ProfileExperience;
