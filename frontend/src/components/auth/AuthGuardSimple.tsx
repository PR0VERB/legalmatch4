/**
 * Simplified Auth Guard Component with Supabase Integration
 *
 * This component provides route protection for the simplified authentication system,
 * supporting both legacy JWT and Supabase authentication during migration.
 */

import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthSimple } from '../../contexts/AuthContextSimple';
import type { AuthGuardProps, UserRoleSimple } from '../../types/auth-simple';
import { ROLE_PERMISSIONS } from '../../types/auth-simple';

/**
 * Auth Guard component for protecting routes
 */
export const AuthGuardSimple: React.FC<AuthGuardProps> = ({
  children,
  requiredRole,
  fallback,
  redirectTo = '/login'
}) => {
  const { user, isAuthenticated, isLoading, authProvider, migrationMode, tokens, supabaseSession } = useAuthSimple();
  const location = useLocation();

  // Enhanced authentication validation for dual auth
  const isValidAuthentication = () => {
    if (!isAuthenticated || !user) return false;
    
    // Check if we have valid tokens/session based on auth provider
    if (authProvider === 'legacy') {
      return tokens !== null;
    } else if (authProvider === 'supabase') {
      return supabaseSession !== null;
    } else if (authProvider === 'dual') {
      // In dual mode, either token type is acceptable
      return tokens !== null || supabaseSession !== null;
    }
    
    return false;
  };

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="text-gray-600">
            {migrationMode === 'dual' ? 'Verifying authentication...' : 'Loading...'}
          </p>
          {migrationMode === 'dual' && (
            <p className="text-xs text-gray-500">Checking both legacy and modern authentication</p>
          )}
        </div>
      </div>
    );
  }

  // Enhanced authentication check for dual auth
  if (!isValidAuthentication()) {
    return (
      <Navigate
        to={redirectTo}
        state={{ from: location, authProvider, migrationMode }}
        replace
      />
    );
  }

  // Check role-based access if required role is specified
  if (requiredRole && user && !hasRequiredRole(user.role, requiredRole)) {
    // Show fallback component if provided
    if (fallback) {
      return <>{fallback}</>;
    }

    // Default unauthorized message
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="max-w-md w-full bg-white shadow-lg rounded-lg p-8 text-center">
          <div className="mb-4">
            <svg 
              className="mx-auto h-16 w-16 text-red-500" 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" 
              />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
          <p className="text-gray-600 mb-6">
            You don't have permission to access this page.
            {requiredRole && ` This page requires ${getRoleDisplayName(requiredRole)} access.`}
          </p>
          {migrationMode === 'dual' && (
            <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
              <p className="text-sm text-yellow-800">
                <strong>Note:</strong> During our authentication system upgrade, some permissions may need to be re-verified.
                Try logging out and logging back in if you believe you should have access.
              </p>
            </div>
          )}
          <div className="space-y-3">
            <button
              onClick={() => window.history.back()}
              className="w-full bg-gray-600 hover:bg-gray-700 text-white font-medium py-2 px-4 rounded-md transition duration-200"
            >
              Go Back
            </button>
            <Navigate to="/" replace />
          </div>
        </div>
      </div>
    );
  }

  // User is authenticated and has required role, render children
  return <>{children}</>;
};

/**
 * Check if user has required role or higher permissions
 */
function hasRequiredRole(userRole: UserRoleSimple, requiredRole: UserRoleSimple): boolean {
  // Admin has access to everything
  if (userRole === 'ADMIN') {
    return true;
  }

  // Exact role match
  if (userRole === requiredRole) {
    return true;
  }

  // Role hierarchy: ADMIN > LAWYER > CONSUMER
  const roleHierarchy: Record<UserRoleSimple, number> = {
    'CONSUMER': 1,
    'LAWYER': 2,
    'ADMIN': 3
  };

  return roleHierarchy[userRole] >= roleHierarchy[requiredRole];
}

/**
 * Get display name for role
 */
function getRoleDisplayName(role: UserRoleSimple): string {
  const displayNames: Record<UserRoleSimple, string> = {
    'CONSUMER': 'Consumer',
    'LAWYER': 'Lawyer',
    'ADMIN': 'Administrator'
  };

  return displayNames[role] || role;
}

/**
 * Hook for checking permissions in components
 */
export const usePermissions = () => {
  const { user, authProvider, migrationMode, isAuthenticated } = useAuthSimple();

  const hasPermission = (permission: string): boolean => {
    if (!user || !isAuthenticated) return false;

    const userPermissions = ROLE_PERMISSIONS[user.role] || [];
    
    // Check for wildcard permission (admin)
    if (userPermissions.includes('*')) {
      return true;
    }

    // Check for specific permission
    return userPermissions.includes(permission);
  };

  const hasRole = (role: UserRoleSimple): boolean => {
    if (!user || !isAuthenticated) return false;
    return hasRequiredRole(user.role, role);
  };

  const hasAnyRole = (roles: UserRoleSimple[]): boolean => {
    if (!user || !isAuthenticated) return false;
    return roles.some(role => hasRequiredRole(user.role, role));
  };

  const getAuthStatus = () => {
    return {
      isAuthenticated,
      authProvider,
      migrationMode,
      hasLegacyAuth: authProvider === 'legacy' || authProvider === 'dual',
      hasSupabaseAuth: authProvider === 'supabase' || authProvider === 'dual',
    };
  };

  return {
    hasPermission,
    hasRole,
    hasAnyRole,
    userRole: user?.role,
    isAdmin: user?.role === 'ADMIN',
    isLawyer: user?.role === 'LAWYER',
    isConsumer: user?.role === 'CONSUMER',
    getAuthStatus,
    authProvider,
    migrationMode
  };
};

/**
 * Higher-order component for protecting components
 */
export const withAuthGuard = <P extends object>(
  Component: React.ComponentType<P>,
  requiredRole?: UserRoleSimple,
  fallback?: React.ReactNode
) => {
  const WrappedComponent = (props: P) => (
    <AuthGuardSimple requiredRole={requiredRole} fallback={fallback}>
      <Component {...props} />
    </AuthGuardSimple>
  );

  WrappedComponent.displayName = `withAuthGuard(${Component.displayName || Component.name})`;
  
  return WrappedComponent;
};

/**
 * Component for conditionally rendering content based on permissions
 */
interface PermissionGateProps {
  children: React.ReactNode;
  permission?: string;
  role?: UserRoleSimple;
  roles?: UserRoleSimple[];
  fallback?: React.ReactNode;
  requireAll?: boolean; // If true, user must have ALL specified permissions/roles
}

export const PermissionGate: React.FC<PermissionGateProps> = ({
  children,
  permission,
  role,
  roles,
  fallback = null,
  requireAll = false
}) => {
  const { hasPermission, hasRole, hasAnyRole, migrationMode } = usePermissions();

  let hasAccess = true;

  // Check permission
  if (permission && !hasPermission(permission)) {
    hasAccess = false;
  }

  // Check single role
  if (role && !hasRole(role)) {
    hasAccess = false;
  }

  // Check multiple roles
  if (roles) {
    if (requireAll) {
      // User must have ALL roles
      hasAccess = roles.every(r => hasRole(r));
    } else {
      // User must have ANY role
      hasAccess = hasAnyRole(roles);
    }
  }

  // Enhanced fallback for migration mode
  const enhancedFallback = migrationMode === 'dual' && !hasAccess ? (
    <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-md">
      <div className="flex">
        <div className="flex-shrink-0">
          <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
        </div>
        <div className="ml-3">
          <p className="text-sm text-yellow-800">
            Access restricted during authentication system upgrade. Please try refreshing or logging in again.
          </p>
        </div>
      </div>
    </div>
  ) : fallback;

  return hasAccess ? <>{children}</> : <>{enhancedFallback}</>;
};

export default AuthGuardSimple;