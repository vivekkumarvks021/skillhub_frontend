import { GraduationCap } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

import { formatProfileDate } from "@/features/connect/utils/formatProfileDate";

const ProfileEducation = ({ education = [] }) => {
  return (
    <Card>
      <CardContent className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">Education</h2>

        {education.length === 0 ? (
          <p className="text-sm text-slate-500">
            No education details added yet.
          </p>
        ) : (
          <div className="divide-y">
            {education.map((item) => (
              <div
                key={item._id}
                className="flex items-start gap-3 py-4 first:pt-0 last:pb-0"
              >
                {/* Institution Icon */}
                <div className="shrink-0 rounded-lg bg-slate-100 p-3">
                  <GraduationCap className="size-6 text-slate-600" />
                </div>

                {/* Education Details */}
                <div className="min-w-0 flex-1 space-y-1">
                  <h3 className="break-words font-semibold text-slate-900">
                    {item.institution}
                  </h3>

                  <p className="text-sm text-slate-700">
                    {[item.degree, item.fieldOfStudy]
                      .filter(Boolean)
                      .join(", ")}
                  </p>

                  <p className="text-xs text-slate-500">
                    {formatProfileDate(item.startDate)}
                    {" – "}
                    {formatProfileDate(item.endDate) || "Not specified"}
                  </p>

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

export default ProfileEducation;
