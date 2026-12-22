import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import CommonDialog from "@/components/common/CommonDialog";
import { Button } from "@/components/ui/button";

import JobForm from "./JobForm";
import { jobSchema } from "../validators/job.schema";

import { getJobFormValues, getJobPayload } from "../utils/job.utils";

import { useCreateJobMutation, useUpdateJobMutation } from "../services/jobApi";

const JobEditorDialog = ({ job, open, onOpenChange }) => {
  const isEdit = Boolean(job?._id);

  const [createJob] = useCreateJobMutation();
  const [updateJob] = useUpdateJobMutation();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(jobSchema),
    defaultValues: getJobFormValues(job),
  });

  const onSubmit = async (values) => {
    try {
      const data = getJobPayload(values);

      if (isEdit) {
        await updateJob({
          jobId: job._id,
          data,
        }).unwrap();
      } else {
        await createJob(data).unwrap();
      }

      onOpenChange(false);
    } catch (error) {
      setError("root.server", {
        message: error?.data?.message || "Unable to save job",
      });
    }
  };

  return (
    <CommonDialog
      open={open}
      onOpenChange={onOpenChange}
      title={isEdit ? "Edit Job" : "Post a Job"}
      description={
        isEdit
          ? "Update the job information."
          : "Create a job for your company."
      }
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

          <Button type="submit" form="job-form" disabled={isSubmitting}>
            {isSubmitting
              ? "Saving..."
              : isEdit
                ? "Save Changes"
                : "Create Draft"}
          </Button>
        </>
      }
    >
      <form id="job-form" onSubmit={handleSubmit(onSubmit)}>
        <JobForm register={register} errors={errors} />

        {errors.root?.server && (
          <p className="mt-3 text-sm text-destructive">
            {errors.root.server.message}
          </p>
        )}
      </form>
    </CommonDialog>
  );
};

export default JobEditorDialog;
