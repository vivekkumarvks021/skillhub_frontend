import { Navigate, Outlet, useOutletContext } from "react-router-dom";

const JobsRoleRoute = ({ allowedRole }) => {
  const context = useOutletContext();

  if (context?.role !== allowedRole) {
    return <Navigate to="/dashboard/forbidden" replace />;
  }

  return <Outlet context={context} />;
};

export default JobsRoleRoute;
