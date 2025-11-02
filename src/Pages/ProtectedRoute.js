// src/ProtectedRoute.js
import React from "react";
import { Navigate, useLocation } from "react-router-dom";

function ProtectedRoute({ children, requiredRole }) {
  const isLoggedIn = sessionStorage.getItem("isLoggedIn");
  const location = useLocation();

  if (!isLoggedIn) {
    // Redirect to login but keep track of the original page
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requiredRole) {
    try {
      const stored = sessionStorage.getItem("user");
      const user = stored ? JSON.parse(stored) : null;
      const role = user?.role;
      if (!role || role !== requiredRole) {
        // If role mismatch, send to a generic dashboard/home
        return <Navigate to="/dashboard" replace />;
      }
    } catch (e) {
      return <Navigate to="/login" state={{ from: location }} replace />;
    }
  }

  return children;
}

export default ProtectedRoute;
