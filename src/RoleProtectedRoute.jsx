import { Navigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useEffect } from "react";

export default function RoleProtectedRoute({ children, allowedRoles }) {
  const token = localStorage.getItem("usertoken");
  const role = localStorage.getItem("jobuserRole");

  useEffect(() => {
    if (!token) {
      toast.error("Please login");
    } else if (!allowedRoles.includes(role)) {
      toast.error("Access denied");
    }
  }, [token, role, allowedRoles]);

  if (!token) {
    return <Navigate to="/auth" replace />;
  }

  if (!allowedRoles.includes(role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}
