import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ children, role }) => {
  const { isLoggedIn, user, loading } = useAuth();

  if (loading) return null;

  // ❌ Not logged in
  if (!isLoggedIn) {
    return <Navigate to="/login" />;
  }

  // ❌ Wrong role
  if (role && user?.role !== role) {
    return <Navigate to="/unauthorized" />;
  }

  // ✅ Allowed
  return children;
};

export default ProtectedRoute;
