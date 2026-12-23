import { Badge } from "@/components/ui/badge";
import { cn } from "cn";

const STATUS_STYLES = {
  applied: "bg-blue-500/10 text-blue-600",
  under_review: "bg-yellow-500/10 text-yellow-600",
  shortlisted: "bg-green-500/10 text-green-600",
  interview_scheduled: "bg-purple-500/10 text-purple-600",
  hired: "bg-emerald-500/10 text-emerald-600",
  rejected: "bg-red-500/10 text-red-600",
  withdrawn: "bg-muted text-muted-foreground",
};

const ApplicationStatusBadge = ({ status }) => {
  if (!status) return null;

  return (
    <Badge
      variant="outline"
      className={cn("capitalize", STATUS_STYLES[status])}
    >
      {status.replaceAll("_", " ")}
    </Badge>
  );
};

export default ApplicationStatusBadge;
