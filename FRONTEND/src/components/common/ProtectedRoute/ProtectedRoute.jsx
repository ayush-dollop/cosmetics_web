import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../../context/useAuth.js";

const ProtectedRoute = ({ children, adminOnly = false, userOnly = false }) => {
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
    // Preserve the page the user tried to visit so we can redirect back after login
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const staffRoles = ["admin", "manager", "inventory", "support"];

  if (adminOnly && !staffRoles.includes(user?.role)) {
    return <Navigate to={user?.role === "user" ? "/dashboard" : "/"} replace />;
  }

  if (userOnly && staffRoles.includes(user?.role)) {
    return <Navigate to="/admin" replace />;
  }

  return children;
};

export default ProtectedRoute;
