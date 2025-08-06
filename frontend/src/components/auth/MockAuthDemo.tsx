import React, { useState } from 'react';
import { MockAuthProvider } from '../../contexts/MockAuthContext';
import { useMockAuth, useMockUser, useMockRoleSwitch } from '../../hooks/useMockAuth';
import type { UserRole } from '../../types/auth';

// Demo component to test mock authentication
const MockAuthDemo: React.FC = () => {
  const {
    user,
    isAuthenticated,
    isLoading,
    error,
    login,
    logout,
    register,
    clearError,
  } = useMockAuth();

  const { fullName, initials, currentRole, availableRoles } = useMockUser();
  const { switchRole, canSwitchRoles } = useMockRoleSwitch();

  const [loginForm, setLoginForm] = useState({
    email: 'john.doe@email.com',
    password: 'password123',
  });

  const [registerForm, setRegisterForm] = useState({
    email: 'newuser@email.com',
    password: 'password123',
    firstName: 'New',
    lastName: 'User',
    role: 'CONSUMER' as UserRole,
    acceptTerms: true,
  });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login(loginForm);
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await register(registerForm);
    } catch (error) {
      console.error('Registration failed:', error);
    }
  };

  const handleRoleSwitch = async (role: UserRole) => {
    try {
      await switchRole(role);
    } catch (error) {
      console.error('Role switch failed:', error);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-lg">Loading authentication...</div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <h1 className="text-3xl font-bold text-center mb-8">Mock Authentication Demo</h1>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          <div className="flex justify-between items-center">
            <span>{error}</span>
            <button
              onClick={clearError}
              className="text-red-700 hover:text-red-900"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {!isAuthenticated ? (
        <div className="grid md:grid-cols-2 gap-6">
          {/* Login Form */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">Login</h2>
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={loginForm.email}
                  onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                {isLoading ? 'Logging in...' : 'Login'}
              </button>
            </form>

            <div className="mt-4 text-sm text-gray-600">
              <p className="font-medium">Test Users:</p>
              <ul className="mt-2 space-y-1">
                <li>• john.doe@email.com (Consumer)</li>
                <li>• alexandra.smith@lawfirm.co.za (Lawyer)</li>
                <li>• admin@legalmatch.co.za (Admin/Moderator)</li>
                <li>• multi.role@legalmatch.co.za (Consumer/Lawyer)</li>
              </ul>
            </div>
          </div>

          {/* Register Form */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">Register</h2>
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={registerForm.email}
                  onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  value={registerForm.password}
                  onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    First Name
                  </label>
                  <input
                    type="text"
                    value={registerForm.firstName}
                    onChange={(e) => setRegisterForm({ ...registerForm, firstName: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Last Name
                  </label>
                  <input
                    type="text"
                    value={registerForm.lastName}
                    onChange={(e) => setRegisterForm({ ...registerForm, lastName: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Role
                </label>
                <select
                  value={registerForm.role}
                  onChange={(e) => setRegisterForm({ ...registerForm, role: e.target.value as UserRole })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="CONSUMER">Consumer</option>
                  <option value="LAWYER">Lawyer</option>
                </select>
              </div>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:opacity-50"
              >
                {isLoading ? 'Registering...' : 'Register'}
              </button>
            </form>
          </div>
        </div>
      ) : (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-2xl font-semibold">Welcome, {fullName}!</h2>
              <p className="text-gray-600">Current Role: {currentRole}</p>
              <p className="text-sm text-gray-500">User ID: {user?.id}</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center font-semibold">
                {initials}
              </div>
              <button
                onClick={handleLogout}
                className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700"
              >
                Logout
              </button>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-semibold mb-3">User Information</h3>
              <div className="space-y-2 text-sm">
                <p><strong>Email:</strong> {user?.email}</p>
                <p><strong>Phone:</strong> {user?.phoneNumber || 'Not provided'}</p>
                <p><strong>Verified:</strong> {user?.isVerified ? 'Yes' : 'No'}</p>
                <p><strong>Active:</strong> {user?.isActive ? 'Yes' : 'No'}</p>
                <p><strong>Available Roles:</strong> {availableRoles.join(', ')}</p>
                <p><strong>Created:</strong> {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Unknown'}</p>
              </div>
            </div>

            {canSwitchRoles && (
              <div>
                <h3 className="text-lg font-semibold mb-3">Role Switching</h3>
                <p className="text-sm text-gray-600 mb-3">
                  You have multiple roles. Switch between them:
                </p>
                <div className="space-y-2">
                  {availableRoles
                    .filter(role => role !== currentRole)
                    .map(role => (
                      <button
                        key={role}
                        onClick={() => handleRoleSwitch(role)}
                        disabled={isLoading}
                        className="block w-full text-left px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-md disabled:opacity-50"
                      >
                        Switch to {role}
                      </button>
                    ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// Wrapper component with provider
const MockAuthDemoWithProvider: React.FC = () => {
  return (
    <MockAuthProvider>
      <MockAuthDemo />
    </MockAuthProvider>
  );
};

export default MockAuthDemoWithProvider;