import { useNavigate, useParams, useSearchParams } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { cn } from "cn";

import JobCard from "../components/JobCard";
import JobFilters from "../components/JobFilters";
import JobDetails from "../components/JobDetails";

import { useGetPublishedJobsQuery } from "../services/jobApi";

const BROWSE_PATH = "/dashboard/connect/jobs/browse";

const BrowseJobsPage = () => {
  const navigate = useNavigate();
  const { jobId } = useParams();

  const [searchParams] = useSearchParams();

  const page = Math.max(1, parseInt(searchParams.get("page"), 10) || 1);

  const filters = {
    search: searchParams.get("search") || "",
    location: searchParams.get("location") || "",
    workMode: searchParams.get("workMode") || "",
    employmentType: searchParams.get("employmentType") || "",
    experience: searchParams.get("experience") || "",
  };

  const {
    currentData: data,
    isFetching,
    isError,
  } = useGetPublishedJobsQuery({
    ...filters,
    page,
    limit: 12,
  });

  const jobs = data?.jobs || [];
  const pagination = data?.pagination;

  const selectedJobId = jobId || jobs[0]?._id;

  const navigateToJobs = (params) => {
    const search = params.toString();

    navigate({
      pathname: BROWSE_PATH,
      search: search ? `?${search}` : "",
    });
  };

  const handleFiltersChange = (values) => {
    const params = new URLSearchParams();

    Object.entries(values).forEach(([key, value]) => {
      if (String(value).trim()) {
        params.set(key, String(value).trim());
      }
    });

    navigateToJobs(params);
  };

  const handlePageChange = (nextPage) => {
    const params = new URLSearchParams(searchParams);

    params.set("page", nextPage);

    navigateToJobs(params);
  };

  const handleJobSelect = (id) => {
    navigate({
      pathname: `${BROWSE_PATH}/${id}`,
      search: searchParams.toString() ? `?${searchParams.toString()}` : "",
    });
  };

  return (
    <div className="flex flex-col gap-4">
      <JobFilters filters={filters} onChange={handleFiltersChange} />

      {jobId && (
        <Button
          variant="outline"
          className="w-fit lg:hidden"
          onClick={() => navigateToJobs(searchParams)}
        >
          Back to jobs
        </Button>
      )}

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(280px,340px)_minmax(0,1fr)]">
        {/* Job Listing */}
        <section className={cn("space-y-3", jobId && "hidden lg:block")}>
          <p className="text-sm text-muted-foreground">
            {pagination?.total ?? 0} jobs found
          </p>

          {isFetching && !data && <p>Loading jobs...</p>}

          {isError && <p>Failed to fetch jobs.</p>}

          {!isFetching && !isError && !jobs.length && <p>No jobs found.</p>}

          {jobs.map((job) => (
            <JobCard
              key={job._id}
              job={job}
              isSelected={selectedJobId === job._id}
              onSelect={handleJobSelect}
            />
          ))}

          {pagination?.totalPages > 1 && (
            <div className="flex items-center justify-between">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => handlePageChange(page - 1)}
              >
                Previous
              </Button>

              <span className="text-sm">
                {page} / {pagination.totalPages}
              </span>

              <Button
                variant="outline"
                size="sm"
                disabled={page >= pagination.totalPages}
                onClick={() => handlePageChange(page + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </section>

        {/* Selected Job Details */}
        {selectedJobId && (
          <section className={cn(!jobId && "hidden lg:block")}>
            <JobDetails jobId={selectedJobId} />
          </section>
        )}
      </div>
    </div>
  );
};

export default BrowseJobsPage;
