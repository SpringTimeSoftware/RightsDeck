import React from 'react';
import { useDispatch } from 'react-redux';
import { logout } from '../store/slices/authSlice';
import { 
  useIsAuthenticated, 
  useUser, 
  useCustName, 
  useUserType, 
  useEmailID 
} from '../store/hooks';

/**
 * Example component showing how to use Redux auth state
 * This demonstrates various ways to access and use authentication data
 */
const AuthExample = () => {
  const dispatch = useDispatch();
  
  // Using individual hooks
  const isAuthenticated = useIsAuthenticated();
  const user = useUser();
  const custName = useCustName();
  const userType = useUserType();
  const emailID = useEmailID();

  const handleLogout = () => {
    dispatch(logout());
  };

  if (!isAuthenticated) {
    return (
      <div className="p-4">
        <h2 className="text-xl font-bold mb-4">Authentication Example</h2>
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          <p>User is not logged in. Please log in to see user information.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Authentication Example</h2>
      
      <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
        <p className="font-bold">User is authenticated!</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="bg-white p-4 rounded shadow">
          <h3 className="font-bold text-lg mb-2">User Information</h3>
          <p><strong>Name:</strong> {custName}</p>
          <p><strong>Email:</strong> {emailID}</p>
          <p><strong>User Type:</strong> {userType}</p>
          <p><strong>Customer ID:</strong> {user?.CustID}</p>
        </div>

        <div className="bg-white p-4 rounded shadow">
          <h3 className="font-bold text-lg mb-2">Full User Object</h3>
          <pre className="text-xs bg-gray-100 p-2 rounded overflow-auto">
            {JSON.stringify(user, null, 2)}
          </pre>
        </div>
      </div>

      <button
        onClick={handleLogout}
        className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
      >
        Logout
      </button>
    </div>
  );
};

export default AuthExample;
