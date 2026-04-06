import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAdminAuth } from "./auth";

const AdminProtectedRoute = () => {
  const { token } = useAdminAuth();
  const location = useLocation();

  if (!token) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
};

export default AdminProtectedRoute;
