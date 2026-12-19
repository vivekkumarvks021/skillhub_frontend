import { Navigate } from "react-router-dom";

import ConnectFeedPage from "@/pages/connect/ConnectFeedPage";
import ConnectJobsPage from "@/pages/connect/ConnectJobsPage";
import CreateProfessionalProfilePage from "@/pages/connect/CreateProfessionalProfilePage";
import ProfessionalProfilePage from "@/pages/connect/ProfessionalProfilePage";

// Network Layout
import NetworkLayout from "../network/layouts/NetworkLayout";

// Network Pages
import DiscoverPeoplePage from "../network/pages/DiscoverPeoplePage";
import InvitationsPage from "../network/pages/InvitationsPage";
import MyConnectionsPage from "../network/pages/MyConnectionsPage";
import BlockedUsersPage from "../network/pages/BlockedUsersPage";

export const connectRoutes = [
  {
    index: true,
    element: <ConnectFeedPage />,
  },
  {
    path: "network",
    element: <NetworkLayout />,
    children: [
      {
        index: true,
        element: <Navigate to="people" replace />,
      },
      {
        path: "people",
        element: <DiscoverPeoplePage />,
      },
      {
        path: "invitations",
        element: <InvitationsPage />,
      },
      {
        path: "connections",
        element: <MyConnectionsPage />,
      },
      {
        path: "blocked",
        element: <BlockedUsersPage />,
      },
    ],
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
