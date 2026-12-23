import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import CommonDialog from "@/components/common/CommonDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { jobApplicationSchema } from "../validators/jobApplication.schema";
import { useApplyForJobMutation } from "../services/jobApi";

const ApplyJobDialog = ({ job, open, onOpenChange }) => {
  const [applyForJob] = useApplyForJobMutation();

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(jobApplicationSchema),

    defaultValues: {
      coverLetter: "",
    },
  });

  const handleOpenChange = (nextOpen) => {
    if (!nextOpen) {
      if (isSubmitting) return;

      reset();
    }

    onOpenChange(nextOpen);
  };

  const onSubmit = async (values) => {
    try {
      await applyForJob({
        jobId: job._id,
        data: values,
      }).unwrap();

      reset();
      onOpenChange(false);
    } catch (error) {
      setError("root.server", {
        message: error?.data?.message || "Unable to submit application",
      });
    }
  };

  return (
    <CommonDialog
      open={open}
      onOpenChange={handleOpenChange}
      title="Apply for Job"
      description={`${job.title} at ${job.company?.name || "Company"}`}
      closeDisabled={isSubmitting}
      footer={
        <>
          <Button
            variant="outline"
            disabled={isSubmitting}
            onClick={() => handleOpenChange(false)}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            form="job-application-form"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Submitting..." : "Submit Application"}
          </Button>
        </>
      }
    >
      <form
        id="job-application-form"
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-4"
      >
        <div className="space-y-2">
          <label htmlFor="resume" className="text-sm font-medium">
            Resume <span className="text-destructive">*</span>
          </label>

          <Input
            id="resume"
            type="file"
            accept=".pdf,application/pdf"
            disabled={isSubmitting}
            {...register("resume")}
          />

          <p className="text-xs text-muted-foreground">
            PDF only. Maximum file size: 5 MB.
          </p>

          {errors.resume && (
            <p className="text-xs text-destructive">{errors.resume.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <label htmlFor="coverLetter" className="text-sm font-medium">
            Cover Letter (Optional)
          </label>

          <textarea
            id="coverLetter"
            rows={5}
            disabled={isSubmitting}
            placeholder="Tell the employer why you are a good fit for this role..."
            className="w-full rounded-md border bg-background p-3 text-sm"
            {...register("coverLetter")}
          />

          {errors.coverLetter && (
            <p className="text-xs text-destructive">
              {errors.coverLetter.message}
            </p>
          )}
        </div>

        {errors.root?.server && (
          <p className="text-sm text-destructive">
            {errors.root.server.message}
          </p>
        )}
      </form>
    </CommonDialog>
  );
};

export default ApplyJobDialog;
