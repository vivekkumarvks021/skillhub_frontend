import { useState } from "react";

import { Button } from "@/components/ui/button";

import ApplyJobDialog from "./ApplyJobDialog";
import ApplicationStatusBadge from "./ApplicationStatusBadge";

const JobApplyButton = ({ job, className, size = "default" }) => {
  const [open, setOpen] = useState(false);

  if (job.hasApplied) {
    return <ApplicationStatusBadge status={job.applicationStatus} />;
  }

  return (
    <>
      <Button size={size} className={className} onClick={() => setOpen(true)}>
        Apply Now
      </Button>

      {open && <ApplyJobDialog job={job} open={open} onOpenChange={setOpen} />}
    </>
  );
};

export default JobApplyButton;
