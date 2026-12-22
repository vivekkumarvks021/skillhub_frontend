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

// Chat Layout and Page
import ChatLayout from "../chat/layouts/ChatLayout";
import ChatPage from "../chat/pages/ChatPage";
import { jobsRoutes } from "../jobs/jobs.route";

export const connectRoutes = [
  // Feed
  {
    index: true,
    element: <ConnectFeedPage />,
  },

  // My Network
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

  // Messaging
  {
    path: "chat",
    element: <ChatLayout />,

    children: [
      {
        path: ":conversationId",
        element: <ChatPage />,
      },
    ],
  },

  // Jobs
  jobsRoutes,

  // Create Professional Profile
  {
    path: "profile/create",
    element: <CreateProfessionalProfilePage />,
  },

  // My Professional Profile
  {
    path: "profile/me",
    element: <ProfessionalProfilePage />,
  },
];
