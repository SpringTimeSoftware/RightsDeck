import { useDispatch, useSelector } from 'react-redux';

// Custom hooks for Redux with proper typing
export const useAppDispatch = () => useDispatch();
export const useAppSelector = (selector) => useSelector(selector);

// Convenience hook for auth state
export const useAuth = () => {
  return useAppSelector((state) => state.auth);
};

// Individual auth selectors hooks
export const useIsAuthenticated = () => {
  return useAppSelector((state) => state.auth.isAuthenticated);
};

export const useUser = () => {
  return useAppSelector((state) => state.auth.user);
};

export const useUserType = () => {
  return useAppSelector((state) => state.auth.userType);
};

export const useCustID = () => {
  return useAppSelector((state) => state.auth.CustID);
};

export const useEmailID = () => {
  return useAppSelector((state) => state.auth.EmailID);
};

export const useCustName = () => {
  return useAppSelector((state) => state.auth.CustName);
};

export const useAuthLoading = () => {
  return useAppSelector((state) => state.auth.loading);
};

export const useAuthError = () => {
  return useAppSelector((state) => state.auth.error);
};
