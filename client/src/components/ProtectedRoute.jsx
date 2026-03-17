import { Navigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

const ProtectedRoute = ({ children, roles = [] }) => {

  const { isLoggedIn, user, loading } = useAuth();

  // ⏳ Wait until auth loads
 if (loading) {
  return (
    <div className="d-flex flex-column justify-content-center align-items-center vh-100 bg-light">
      
      <div className="text-center p-4 shadow rounded-4 bg-white">

        <div className="spinner-border text-primary mb-3" style={{width:"3rem", height:"3rem"}} role="status">
          <span className="visually-hidden">Loading...</span>
        </div>

        <h5 className="fw-bold text-primary mb-2">Loading...</h5>
        <p className="text-muted mb-0">Please wait while we prepare your dashboard</p>

      </div>

    </div>
  );
}

  // ❌ Not logged in
  if (!isLoggedIn || !user) {
    return <Navigate to="/login" replace />;
  }

  // ❌ Role not allowed → redirect to their dashboard
  if (roles.length > 0 && !roles.includes(user.role)) {

    if (user.role === "student") {
      return <Navigate to="/dashboard" replace />;
    }

    if (user.role === "staff") {
      return <Navigate to="/staffdashboard" replace />;
    }

    if (user.role === "admin") {
      return <Navigate to="/admin" replace />;
    }

    return <Navigate to="/unauthorized" replace />;
  }

  // ✅ Allowed
  return children;
};

export default ProtectedRoute;