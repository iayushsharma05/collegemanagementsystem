import { Navigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

const ProtectedRoute = ({ children, roles }) => {

  const { isLoggedIn, user, loading } = useAuth();

  // Wait until auth loads
  if (loading) {
    return (
      <div className="text-center mt-5">
        <p>Loading Please Wait...</p>
        <div className="spinner-border text-primary"></div>
      </div>
    );
  }

  // ❌ Not logged in
  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  // ❌ Role not allowed
  if (roles && !roles.includes(user?.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  // ✅ Access granted
  return children;
};

export default ProtectedRoute;
