import { baseApi } from "@/services/baseApi";

const JOB_URL = "/connect/jobs";

const getParams = (params = {}) =>
  Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== "" && value !== undefined && value !== null,
    ),
  );

const getJobTags = (jobs = []) =>
  jobs
    .filter((job) => job?._id)
    .map((job) => ({
      type: "Job",
      id: job._id,
    }));

export const jobApi = baseApi
  .enhanceEndpoints({
    addTagTypes: ["Job", "JobApplication", "SavedJob"],
  })
  .injectEndpoints({
    endpoints: (builder) => ({
      // ==============================
      // DEVELOPER - BROWSE JOBS
      // ==============================

      getPublishedJobs: builder.query({
        query: (params = {}) => ({
          url: `${JOB_URL}/browse`,
          params: getParams(params),
        }),

        transformResponse: (response) => response.data,

        providesTags: (result) => [
          ...getJobTags(result?.jobs),
          { type: "Job", id: "BROWSE_LIST" },
        ],
      }),

      getJobDetails: builder.query({
        query: (jobId) => ({
          url: `${JOB_URL}/browse/${jobId}`,
        }),

        transformResponse: (response) => response.data,

        providesTags: (result, error, jobId) => [{ type: "Job", id: jobId }],
      }),

      // ==============================
      // DEVELOPER - APPLICATIONS
      // ==============================

      applyForJob: builder.mutation({
        query: ({ jobId, data }) => {
          const formData = new FormData();

          formData.append("resume", data.resume);
          formData.append("coverLetter", data.coverLetter || "");

          return {
            url: `${JOB_URL}/browse/${jobId}/apply`,
            method: "POST",
            body: formData,
          };
        },

        invalidatesTags: (result, error, { jobId }) => [
          { type: "Job", id: jobId },
          { type: "JobApplication", id: "MY_APPLICATIONS" },
          { type: "JobApplication", id: jobId },
        ],
      }),

      getMyApplications: builder.query({
        query: (params = {}) => ({
          url: `${JOB_URL}/applications`,
          params: getParams(params),
        }),

        transformResponse: (response) => response.data,

        providesTags: (result) => [
          { type: "JobApplication", id: "MY_APPLICATIONS" },

          ...getJobTags(result?.applications?.map((item) => item.job)),
        ],
      }),

      withdrawApplication: builder.mutation({
        query: ({ applicationId }) => ({
          url: `${JOB_URL}/applications/${applicationId}/withdraw`,
          method: "PATCH",
        }),

        invalidatesTags: (result, error, { jobId }) => [
          { type: "Job", id: jobId },
          { type: "JobApplication", id: "MY_APPLICATIONS" },
          { type: "JobApplication", id: jobId },
        ],
      }),

      // ==============================
      // DEVELOPER - SAVED JOBS
      // ==============================

      getSavedJobs: builder.query({
        query: (params = {}) => ({
          url: `${JOB_URL}/saved`,
          params: getParams(params),
        }),

        transformResponse: (response) => response.data,

        providesTags: (result) => [
          { type: "SavedJob", id: "LIST" },

          ...getJobTags(result?.savedJobs?.map((item) => item.job)),
        ],
      }),

      saveJob: builder.mutation({
        query: (jobId) => ({
          url: `${JOB_URL}/saved/${jobId}`,
          method: "POST",
        }),

        invalidatesTags: (result, error, jobId) => [
          { type: "Job", id: jobId },
          { type: "SavedJob", id: "LIST" },
        ],
      }),

      unsaveJob: builder.mutation({
        query: (jobId) => ({
          url: `${JOB_URL}/saved/${jobId}`,
          method: "DELETE",
        }),

        invalidatesTags: (result, error, jobId) => [
          { type: "Job", id: jobId },
          { type: "SavedJob", id: "LIST" },
        ],
      }),

      // ==============================
      // EMPLOYER - JOB MANAGEMENT
      // ==============================

      getEmployerJobs: builder.query({
        query: (params = {}) => ({
          url: `${JOB_URL}/employer`,
          params: getParams(params),
        }),

        transformResponse: (response) => response.data,

        providesTags: (result) => [
          ...getJobTags(result?.jobs),
          { type: "Job", id: "EMPLOYER_LIST" },
        ],
      }),

      createJob: builder.mutation({
        query: (data) => ({
          url: JOB_URL,
          method: "POST",
          body: data,
        }),

        invalidatesTags: [{ type: "Job", id: "EMPLOYER_LIST" }],
      }),

      updateJob: builder.mutation({
        query: ({ jobId, data }) => ({
          url: `${JOB_URL}/${jobId}`,
          method: "PUT",
          body: data,
        }),

        invalidatesTags: (result, error, { jobId }) => [
          { type: "Job", id: jobId },
          { type: "Job", id: "EMPLOYER_LIST" },
          { type: "Job", id: "BROWSE_LIST" },
        ],
      }),

      publishJob: builder.mutation({
        query: (jobId) => ({
          url: `${JOB_URL}/${jobId}/publish`,
          method: "PATCH",
        }),

        invalidatesTags: (result, error, jobId) => [
          { type: "Job", id: jobId },
          { type: "Job", id: "EMPLOYER_LIST" },
          { type: "Job", id: "BROWSE_LIST" },
        ],
      }),

      closeJob: builder.mutation({
        query: (jobId) => ({
          url: `${JOB_URL}/${jobId}/close`,
          method: "PATCH",
        }),

        invalidatesTags: (result, error, jobId) => [
          { type: "Job", id: jobId },
          { type: "Job", id: "EMPLOYER_LIST" },
          { type: "Job", id: "BROWSE_LIST" },
        ],
      }),

      // ==============================
      // EMPLOYER - APPLICANT MANAGEMENT
      // ==============================

      getJobApplicants: builder.query({
        query: ({ jobId, ...params }) => ({
          url: `${JOB_URL}/${jobId}/applications`,
          params: getParams(params),
        }),

        transformResponse: (response) => response.data,

        providesTags: (result, error, { jobId }) => [
          { type: "JobApplication", id: jobId },
        ],
      }),

      updateApplicationStatus: builder.mutation({
        query: ({ jobId, applicationId, status }) => ({
          url: `${JOB_URL}/${jobId}/applications/${applicationId}/status`,
          method: "PATCH",
          body: { status },
        }),

        invalidatesTags: (result, error, { jobId }) => [
          { type: "Job", id: jobId },
          { type: "JobApplication", id: jobId },
          { type: "JobApplication", id: "MY_APPLICATIONS" },
        ],
      }),

      downloadApplicationResume: builder.mutation({
        queryFn: async (
          { jobId, applicationId, fileName },
          _api,
          _extraOptions,
          baseQuery,
        ) => {
          const result = await baseQuery({
            url: `${JOB_URL}/${jobId}/applications/${applicationId}/resume`,
            method: "GET",

            responseHandler: async (response) => {
              if (response.ok) {
                return response.blob();
              }

              return response.json().catch(() => ({
                message: "Unable to download resume",
              }));
            },
          });

          if (result.error) {
            return { error: result.error };
          }

          const objectUrl = URL.createObjectURL(result.data);

          const link = document.createElement("a");

          link.href = objectUrl;
          link.download = fileName || "resume.pdf";

          document.body.appendChild(link);
          link.click();
          link.remove();

          setTimeout(() => {
            URL.revokeObjectURL(objectUrl);
          }, 1000);

          return {
            data: { success: true },
          };
        },
      }),
    }),

    overrideExisting: false,
  });

export const {
  // Browse Jobs
  useGetPublishedJobsQuery,
  useGetJobDetailsQuery,

  // Job Applications
  useApplyForJobMutation,
  useGetMyApplicationsQuery,
  useWithdrawApplicationMutation,

  // Saved Jobs
  useGetSavedJobsQuery,
  useSaveJobMutation,
  useUnsaveJobMutation,

  // Employer Job Management
  useGetEmployerJobsQuery,
  useCreateJobMutation,
  useUpdateJobMutation,
  usePublishJobMutation,
  useCloseJobMutation,

  // Applicant Management
  useGetJobApplicantsQuery,
  useUpdateApplicationStatusMutation,
  useDownloadApplicationResumeMutation,
} = jobApi;
