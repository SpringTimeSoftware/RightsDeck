import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useIsAuthenticated, useAuthLoading } from '../store/hooks';
import Loader from './loder';

/**
 * ProtectedRoute component that redirects unauthenticated users to login
 * 
 * @param {Object} props
 * @param {React.ReactNode} props.children - The component to render if authenticated
 * @param {string} props.redirectTo - The path to redirect to if not authenticated (default: "/login")
 * @param {Array<string>} props.allowedRoles - Array of user types that can access this route
 */
const ProtectedRoute = ({ 
  children, 
  redirectTo = "/login", 
  allowedRoles = [] 
}) => {
  const isAuthenticated = useIsAuthenticated();
  const isLoading = useAuthLoading();
  const location = useLocation();
  
  // Show loading spinner while checking authentication
  if (isLoading) {
    return <Loader />;
  }

  // If not authenticated, redirect to login with return URL
  if (!isAuthenticated) {
    return (
      <Navigate 
        to={redirectTo} 
        state={{ from: location }} 
        replace 
      />
    );
  }

  // If role-based access control is needed (optional)
  if (allowedRoles.length > 0) {
    // You would need to access userType from Redux state
    // const userType = useUserType();
    // if (!allowedRoles.includes(userType)) {
    //   return <Navigate to="/unauthorized" replace />;
    // }
  }

  // User is authenticated, render the protected component
  return children;
};

/**
 * PublicRoute component that redirects authenticated users away from auth pages
 * Useful for login/register pages that shouldn't be accessible when already logged in
 * 
 * @param {Object} props
 * @param {React.ReactNode} props.children - The component to render if not authenticated
 * @param {string} props.redirectTo - The path to redirect to if authenticated (default: "/")
 */
export const PublicRoute = ({ children, redirectTo = "/" }) => {
  const isAuthenticated = useIsAuthenticated();
  const isLoading = useAuthLoading();

  // Show loading spinner while checking authentication
  if (isLoading) {
    return <Loader />;
  }

  // If authenticated, redirect to home or specified route
  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  // User is not authenticated, render the public component (like login form)
  return children;
};

export default ProtectedRoute;
