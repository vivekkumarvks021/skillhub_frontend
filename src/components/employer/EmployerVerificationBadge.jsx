import { Badge } from "@/components/ui/badge";

const STATUS_CONFIG = {
  pending: {
    label: "Pending Verification",
    className: "border-amber-200 bg-amber-100 text-amber-800",
  },

  approved: {
    label: "Verified",
    className: "border-green-200 bg-green-100 text-green-800",
  },

  rejected: {
    label: "Rejected",
    className: "border-red-200 bg-red-100 text-red-800",
  },
};

export default function EmployerVerificationBadge({ status }) {
  const config = STATUS_CONFIG[status];

  if (!config) {
    return <Badge variant="outline">Unknown</Badge>;
  }

  return (
    <Badge variant="outline" className={config.className}>
      {config.label}
    </Badge>
  );
}
