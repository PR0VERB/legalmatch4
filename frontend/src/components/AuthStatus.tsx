import React from 'react';
import { useAuth, useUser, useRoleAccess } from '../hooks/useAuth';

/**
 * Example component demonstrating authentication system usage
 * This component shows how to use the authentication hooks
 */
const AuthStatus: React.FC = () => {
  const { isAuthenticated, isLoading, error } = useAuth();
  const { user, fullName, currentRole, isLoggedIn } = useUser();
  const { hasMultipleRoles, availableRolesForSwitch } = useRoleAccess();

  if (isLoading) {
    return (
      <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-blue-700">Loading authentication status...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
        <p className="text-red-700">Authentication Error: {error}</p>
      </div>
    );
  }

  if (!isAuthenticated || !isLoggedIn) {
    return (
      <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
        <p className="text-gray-700">Not authenticated</p>
      </div>
    );
  }

  return (
    <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
      <h3 className="text-lg font-semibold text-green-800 mb-2">Authentication Status</h3>
      <div className="space-y-2 text-sm">
        <p><strong>User:</strong> {fullName}</p>
        <p><strong>Email:</strong> {user?.email}</p>
        <p><strong>Current Role:</strong> {currentRole}</p>
        <p><strong>All Roles:</strong> {user?.roles.join(', ')}</p>
        {hasMultipleRoles && (
          <p><strong>Available Role Switches:</strong> {availableRolesForSwitch.join(', ')}</p>
        )}
        <p><strong>Verified:</strong> {user?.isVerified ? 'Yes' : 'No'}</p>
        <p><strong>Active:</strong> {user?.isActive ? 'Yes' : 'No'}</p>
      </div>
    </div>
  );
};

export default AuthStatus;