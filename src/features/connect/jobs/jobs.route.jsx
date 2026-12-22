import { Navigate, useOutletContext } from "react-router-dom";

import JobsLayout from "./layouts/JobsLayout";
import JobsRoleRoute from "./components/JobsRoleRoute";

import BrowseJobsPage from "./pages/BrowseJobsPage";
import SavedJobsPage from "./pages/SavedJobsPage";
import MyApplicationsPage from "./pages/MyApplicationsPage";
import ManageJobsPage from "./pages/ManageJobsPage";
import JobApplicantsPage from "./pages/JobApplicantsPage";

const JobsIndex = () => {
  const { role } = useOutletContext();

  return <Navigate to={role === "employer" ? "manage" : "browse"} replace />;
};

export const jobsRoutes = {
  path: "jobs",
  element: <JobsLayout />,
  children: [
    {
      index: true,
      element: <JobsIndex />,
    },

    // Developer routes
    {
      element: <JobsRoleRoute allowedRole="developer" />,
      children: [
        {
          path: "browse",
          element: <BrowseJobsPage />,
        },
        {
          path: "browse/:jobId",
          element: <BrowseJobsPage />,
        },
        {
          path: "saved",
          element: <SavedJobsPage />,
        },
        {
          path: "applications",
          element: <MyApplicationsPage />,
        },
      ],
    },

    // Employer routes
    {
      element: <JobsRoleRoute allowedRole="employer" />,
      children: [
        {
          path: "manage",
          element: <ManageJobsPage />,
        },
        {
          path: "manage/:jobId/applicants",
          element: <JobApplicantsPage />,
        },
      ],
    },
  ],
};
