import { Navigate } from "react-router-dom";
import { clearAuth, getToken, getRole, isApproved } from "../utils/auth";

const VALID_ROLES = ["farmer", "customer", "admin"];

const ProtectedRoute = ({ children, allow }) => {
  const token = getToken();
  const role = getRole();

  if (!token || !VALID_ROLES.includes(role)) {
    clearAuth();
    return <Navigate to="/login" replace />;
  }

  if (role !== "admin" && !isApproved()) {
    clearAuth();
    return <Navigate to="/login" replace />;
  }

  if (allow && !allow.includes(role)) {
    return <Navigate to={`/${role}-dashboard`} replace />;
  }

  return children;
};

export default ProtectedRoute;
