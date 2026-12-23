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
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(jobApplicationSchema),

    defaultValues: {
      resumeUrl: "",
      coverLetter: "",
    },
  });

  const onSubmit = async (values) => {
    try {
      await applyForJob({
        jobId: job._id,
        data: values,
      }).unwrap();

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
      onOpenChange={onOpenChange}
      title="Apply for Job"
      description={`${job.title} at ${job.company?.name || "Company"}`}
      closeDisabled={isSubmitting}
      footer={
        <>
          <Button
            variant="outline"
            disabled={isSubmitting}
            onClick={() => onOpenChange(false)}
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
          <label htmlFor="resumeUrl" className="text-sm font-medium">
            Resume URL (Optional)
          </label>

          <Input
            id="resumeUrl"
            type="url"
            placeholder="https://example.com/resume.pdf"
            {...register("resumeUrl")}
          />

          {errors.resumeUrl && (
            <p className="text-xs text-destructive">
              {errors.resumeUrl.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label htmlFor="coverLetter" className="text-sm font-medium">
            Cover Letter (Optional)
          </label>

          <textarea
            id="coverLetter"
            rows={5}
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
