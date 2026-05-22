import React from 'react';
import { useIsAuthenticated, useUserType, useUser } from '../store/hooks';

/**
 * Debug component to verify Redux auth state
 * This can be temporarily added to any page to check if Redux is working
 */
const AuthDebug = () => {
  const isAuthenticated = useIsAuthenticated();
  const userType = useUserType();
  const user = useUser();

  return (
    <div className="bg-gray-100 p-4 rounded-lg border border-gray-300 mb-4">
      <h3 className="font-bold text-lg mb-2">Auth Debug Info (Redux)</h3>
      <div className="space-y-1">
        <p><strong>Is Authenticated:</strong> {isAuthenticated ? 'Yes' : 'No'}</p>
        <p><strong>User Type:</strong> {userType || 'Not set'}</p>
        <p><strong>Customer ID:</strong> {user?.CustID || 'Not set'}</p>
        <p><strong>Customer Name:</strong> {user?.CustName || 'Not set'}</p>
        <p><strong>Email:</strong> {user?.EmailID || 'Not set'}</p>
      </div>
      <details className="mt-2">
        <summary className="cursor-pointer font-medium">Full User Object</summary>
        <pre className="mt-2 text-xs bg-white p-2 rounded border overflow-auto max-h-32">
          {JSON.stringify(user, null, 2)}
        </pre>
      </details>
    </div>
  );
};

export default AuthDebug;
