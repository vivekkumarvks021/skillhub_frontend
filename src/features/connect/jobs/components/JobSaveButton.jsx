import { Bookmark, BookmarkCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

import { useSaveJobMutation, useUnsaveJobMutation } from "../services/jobApi";

const JobSaveButton = ({ jobId, isSaved }) => {
  const [saveJob, { isLoading: isSaving, error: saveError }] =
    useSaveJobMutation();

  const [unsaveJob, { isLoading: isRemoving, error: removeError }] =
    useUnsaveJobMutation();

  const handleToggleSave = async () => {
    try {
      if (isSaved) {
        await unsaveJob(jobId).unwrap();
      } else {
        await saveJob(jobId).unwrap();
      }
    } catch (error) {
      console.error(error);
    }
  };

  const label = isSaved ? "Unsave job" : "Save job";

  return (
    <div>
      <Button
        variant="ghost"
        size="icon"
        aria-label={label}
        title={label}
        disabled={isSaving || isRemoving}
        onClick={handleToggleSave}
      >
        {isSaved ? (
          <BookmarkCheck className="size-5 text-primary" />
        ) : (
          <Bookmark className="size-5" />
        )}
      </Button>

      {(saveError || removeError) && (
        <p className="text-xs text-destructive">Action failed</p>
      )}
    </div>
  );
};

export default JobSaveButton;
