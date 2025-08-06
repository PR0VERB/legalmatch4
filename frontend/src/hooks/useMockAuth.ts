import { useContext, useMemo } from 'react';
import { MockAuthContext } from '../contexts/MockAuthContext';
import type { AuthContextValue, User, UserRole } from '../types/auth';
import { hasRole, canSwitchToRole, hasPermission } from '../types/auth';

/**
 * Custom hook to consume MockAuthContext
 * Provides convenient access to mock authentication state and methods
 * Includes type-safe authentication utilities
 * 
 * This hook maintains the same interface as the original useAuth hook
 * but works with the mock authentication system
 */
export const useMockAuth = (): AuthContextValue => {
  const context = useContext(MockAuthContext);

  if (!context) {
    throw new Error('useMockAuth must be used within a MockAuthProvider');
  }

  return context;
};

/**
 * Hook for mock authentication state only (no methods)
 * Useful when you only need to read auth state
 */
export const useMockAuthState = () => {
  const { user, tokens, isAuthenticated, isLoading, error, lastActivity } = useMockAuth();

  return {
    user,
    tokens,
    isAuthenticated,
    isLoading,
    error,
    lastActivity,
  };
};

/**
 * Hook for mock authentication methods only
 * Useful when you only need auth actions
 */
export const useMockAuthActions = () => {
  const {
    login,
    register,
    logout,
    refreshTokens,
    switchRole,
    updateProfile,
    checkAuthStatus,
    clearError,
  } = useMockAuth();

  return {
    login,
    register,
    logout,
    refreshTokens,
    switchRole,
    updateProfile,
    checkAuthStatus,
    clearError,
  };
};

/**
 * Hook for user information and role utilities (mock version)
 */
export const useMockUser = () => {
  const { user } = useMockAuth();

  const userUtils = useMemo(() => {
    if (!user) {
      return {
        user: null,
        isLoggedIn: false,
        currentRole: null,
        availableRoles: [],
        hasRole: () => false,
        canSwitchToRole: () => false,
        hasPermission: () => false,
        isConsumer: false,
        isLawyer: false,
        isAdmin: false,
        isModerator: false,
        fullName: '',
        initials: '',
      };
    }

    const fullName = `${user.firstName} ${user.lastName}`.trim();
    const initials = `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase();

    return {
      user,
      isLoggedIn: true,
      currentRole: user.currentRole,
      availableRoles: user.roles,
      hasRole: (role: UserRole) => hasRole(user, role),
      canSwitchToRole: (role: UserRole) => canSwitchToRole(user, role),
      hasPermission: (permission: string) => hasPermission(user, permission),
      isConsumer: user.currentRole === 'CONSUMER',
      isLawyer: user.currentRole === 'LAWYER',
      isAdmin: user.currentRole === 'ADMIN',
      isModerator: user.currentRole === 'MODERATOR',
      fullName,
      initials,
    };
  }, [user]);

  return userUtils;
};

/**
 * Hook for role-based access control (mock version)
 */
export const useMockRoleAccess = () => {
  const { user } = useMockAuth();

  const roleAccess = useMemo(() => {
    return {
      // Role checks
      hasRole: (role: UserRole) => hasRole(user, role),
      canSwitchToRole: (role: UserRole) => canSwitchToRole(user, role),
      
      // Permission checks
      hasPermission: (permission: string) => hasPermission(user, permission),
      
      // Specific role checks
      isConsumer: hasRole(user, 'CONSUMER'),
      isLawyer: hasRole(user, 'LAWYER'),
      isAdmin: hasRole(user, 'ADMIN'),
      isModerator: hasRole(user, 'MODERATOR'),
      
      // Current role checks
      isCurrentlyConsumer: user?.currentRole === 'CONSUMER',
      isCurrentlyLawyer: user?.currentRole === 'LAWYER',
      isCurrentlyAdmin: user?.currentRole === 'ADMIN',
      isCurrentlyModerator: user?.currentRole === 'MODERATOR',
      
      // Multi-role checks
      hasMultipleRoles: (user?.roles?.length || 0) > 1,
      canSwitchRoles: (user?.roles?.length || 0) > 1,
      
      // Available roles for switching
      availableRolesForSwitch: user?.roles?.filter(role => role !== user.currentRole) || [],
      
      // Permission-based access
      canViewLawyers: hasPermission(user, 'view_lawyers'),
      canBookConsultations: hasPermission(user, 'book_consultations'),
      canViewClients: hasPermission(user, 'view_clients'),
      canManageAvailability: hasPermission(user, 'manage_availability'),
      canViewEarnings: hasPermission(user, 'view_earnings'),
      canManageUsers: hasPermission(user, 'manage_users'),
      canViewAnalytics: hasPermission(user, 'view_analytics'),
      canModerateContent: hasPermission(user, 'moderate_content'),
    };
  }, [user]);

  return roleAccess;
};

/**
 * Hook for mock authentication loading states
 */
export const useMockAuthLoading = () => {
  const { isLoading, error } = useMockAuth();

  return {
    isLoading,
    hasError: !!error,
    error,
    isReady: !isLoading,
  };
};

/**
 * Hook for mock token management
 */
export const useMockTokens = () => {
  const { tokens, refreshTokens } = useMockAuth();

  const tokenUtils = useMemo(() => {
    return {
      tokens,
      hasTokens: !!tokens,
      accessToken: tokens?.accessToken.token || null,
      refreshToken: tokens?.refreshToken.token || null,
      accessTokenExpiry: tokens?.accessToken.expiresAt || null,
      refreshTokenExpiry: tokens?.refreshToken.expiresAt || null,
      refreshTokens,
    };
  }, [tokens, refreshTokens]);

  return tokenUtils;
};

/**
 * Hook for mock authentication guards
 * Useful for protecting routes and components
 */
export const useMockAuthGuard = () => {
  const { isAuthenticated, isLoading, user } = useMockAuth();

  const guards = useMemo(() => {
    return {
      // Basic authentication guard
      requireAuth: () => {
        if (isLoading) return { allowed: false, reason: 'loading' };
        if (!isAuthenticated) return { allowed: false, reason: 'not_authenticated' };
        return { allowed: true, reason: null };
      },

      // Role-based guards
      requireRole: (role: UserRole) => {
        const authCheck = guards.requireAuth();
        if (!authCheck.allowed) return authCheck;
        
        if (!hasRole(user, role)) {
          return { allowed: false, reason: 'insufficient_role' };
        }
        return { allowed: true, reason: null };
      },

      // Current role guard
      requireCurrentRole: (role: UserRole) => {
        const authCheck = guards.requireAuth();
        if (!authCheck.allowed) return authCheck;
        
        if (user?.currentRole !== role) {
          return { allowed: false, reason: 'wrong_current_role' };
        }
        return { allowed: true, reason: null };
      },

      // Permission-based guard
      requirePermission: (permission: string) => {
        const authCheck = guards.requireAuth();
        if (!authCheck.allowed) return authCheck;
        
        if (!hasPermission(user, permission)) {
          return { allowed: false, reason: 'insufficient_permission' };
        }
        return { allowed: true, reason: null };
      },

      // Multiple roles guard (user must have at least one of the specified roles)
      requireAnyRole: (roles: UserRole[]) => {
        const authCheck = guards.requireAuth();
        if (!authCheck.allowed) return authCheck;
        
        const hasAnyRole = roles.some(role => hasRole(user, role));
        if (!hasAnyRole) {
          return { allowed: false, reason: 'insufficient_role' };
        }
        return { allowed: true, reason: null };
      },

      // All roles guard (user must have all specified roles)
      requireAllRoles: (roles: UserRole[]) => {
        const authCheck = guards.requireAuth();
        if (!authCheck.allowed) return authCheck;
        
        const hasAllRoles = roles.every(role => hasRole(user, role));
        if (!hasAllRoles) {
          return { allowed: false, reason: 'insufficient_role' };
        }
        return { allowed: true, reason: null };
      },
    };
  }, [isAuthenticated, isLoading, user]);

  return guards;
};

/**
 * Hook for mock profile management
 */
export const useMockProfile = () => {
  const { user, updateProfile } = useMockAuth();

  const profileUtils = useMemo(() => {
    if (!user) {
      return {
        user: null,
        fullName: '',
        initials: '',
        isVerified: false,
        isActive: false,
        updateProfile,
      };
    }

    const fullName = `${user.firstName} ${user.lastName}`.trim();
    const initials = `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase();

    return {
      user,
      fullName,
      initials,
      isVerified: user.isVerified,
      isActive: user.isActive,
      updateProfile,
    };
  }, [user, updateProfile]);

  return profileUtils;
};

/**
 * Hook for mock role switching
 */
export const useMockRoleSwitch = () => {
  const { user, switchRole, isLoading } = useMockAuth();

  const roleSwitchUtils = useMemo(() => {
    const availableRoles = user?.roles?.filter(role => role !== user.currentRole) || [];
    
    return {
      currentRole: user?.currentRole || null,
      availableRoles,
      canSwitchRoles: availableRoles.length > 0,
      isLoading,
      switchRole,
      canSwitchToRole: (role: UserRole) => canSwitchToRole(user, role),
    };
  }, [user, switchRole, isLoading]);

  return roleSwitchUtils;
};

// Export default hook
export default useMockAuth;

// Re-export all hooks for convenience
export {
  useMockAuth as useAuth, // Alias for drop-in replacement
  useMockAuthState as useAuthState,
  useMockAuthActions as useAuthActions,
  useMockUser as useUser,
  useMockRoleAccess as useRoleAccess,
  useMockAuthLoading as useAuthLoading,
  useMockTokens as useTokens,
  useMockAuthGuard as useAuthGuard,
  useMockProfile as useProfile,
  useMockRoleSwitch as useRoleSwitch,
};