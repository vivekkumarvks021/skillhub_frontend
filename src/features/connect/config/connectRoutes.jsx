import ConnectFeedPage from "@/pages/connect/ConnectFeedPage";
import ConnectNetworkPage from "@/pages/connect/ConnectNetworkPage";
import ConnectJobsPage from "@/pages/connect/ConnectJobsPage";
import CreateProfessionalProfilePage from "@/pages/connect/CreateProfessionalProfilePage";
import ProfessionalProfilePage from "@/pages/connect/ProfessionalProfilePage";

export const connectRoutes = [
  {
    index: true,
    element: <ConnectFeedPage />,
  },
  {
    path: "network",
    element: <ConnectNetworkPage />,
  },
  {
    path: "jobs",
    element: <ConnectJobsPage />,
  },
  {
    path: "profile/create",
    element: <CreateProfessionalProfilePage />,
  },
  {
    path: "profile/me",
    element: <ProfessionalProfilePage />,
  },
];
