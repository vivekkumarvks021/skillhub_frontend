import { Card, CardContent } from "@/components/ui/card";

const ProfileSkills = ({ skills = [] }) => {
  return (
    <Card>
      <CardContent className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">Skills</h2>

        {skills.length === 0 ? (
          <p className="text-sm text-slate-500">No skills added yet.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {skills.map((skill) => (
              <span
                key={skill}
                className="max-w-full break-words rounded-full border bg-slate-50 px-3 py-1.5 text-sm font-medium text-slate-700"
              >
                {skill}
              </span>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ProfileSkills;
