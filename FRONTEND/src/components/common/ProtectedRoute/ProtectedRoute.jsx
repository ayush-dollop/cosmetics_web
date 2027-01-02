import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../../context/useAuth.js";

const STAFF_ROLES = [
  "super_admin",
  "admin",
  "manager",
  "order_manager",
  "inventory",
  "support",
];

const ProtectedRoute = ({
  children,
  adminOnly = false,
  userOnly = false,
  artistOnly = false,
}) => {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <main className="protected-route-loading" aria-live="polite">
        Verifying your session...
      </main>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (adminOnly && !STAFF_ROLES.includes(user?.role)) {
    return (
      <Navigate
        to={user?.role === "artist" ? "/artist" : "/dashboard"}
        replace
      />
    );
  }

  if (artistOnly && user?.role !== "artist" && !STAFF_ROLES.includes(user?.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  if (userOnly && STAFF_ROLES.includes(user?.role)) {
    return <Navigate to="/admin" replace />;
  }

  return children;
};

export default ProtectedRoute;
