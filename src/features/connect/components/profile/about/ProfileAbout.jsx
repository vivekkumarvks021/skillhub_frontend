import { Card, CardContent } from "@/components/ui/card";

const ProfileAbout = ({ about }) => {
  return (
    <Card>
      <CardContent className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">About</h2>

        <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-600">
          {about || "No introduction added yet."}
        </p>
      </CardContent>
    </Card>
  );
};

export default ProfileAbout;
