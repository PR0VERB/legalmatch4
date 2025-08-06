import React, { createContext, useCallback, useEffect, useReducer, useRef } from 'react';
import type {
  AuthContextValue,
  AuthState,
  User,
  TokenPair,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  RefreshTokenResponse,
  SwitchRoleRequest,
  SwitchRoleResponse,
  UserRole,
} from '../types/auth';
import { mockAuthService } from '../services/mockAuth';

// Auth action types (same as original)
type AuthAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_USER'; payload: User | null }
  | { type: 'SET_TOKENS'; payload: TokenPair | null }
  | { type: 'SET_AUTHENTICATED'; payload: boolean }
  | { type: 'CLEAR_AUTH' }
  | { type: 'UPDATE_LAST_ACTIVITY'; payload: string };

// Initial auth state (same as original)
const initialAuthState: AuthState = {
  user: null,
  tokens: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,
  lastActivity: null,
};

// Auth reducer (same as original)
function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'SET_USER':
      return { ...state, user: action.payload };
    case 'SET_TOKENS':
      return { ...state, tokens: action.payload };
    case 'SET_AUTHENTICATED':
      return { ...state, isAuthenticated: action.payload };
    case 'UPDATE_LAST_ACTIVITY':
      return { ...state, lastActivity: action.payload };
    case 'CLEAR_AUTH':
      return {
        ...initialAuthState,
        isLoading: false,
      };
    default:
      return state;
  }
}

// Create the context
export const MockAuthContext = createContext<AuthContextValue | null>(null);

// Auth provider props
interface MockAuthProviderProps {
  children: React.ReactNode;
}

// Mock Auth provider component
export const MockAuthProvider: React.FC<MockAuthProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialAuthState);
  const refreshTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const activityCheckIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Clear error
  const clearError = useCallback(() => {
    dispatch({ type: 'SET_ERROR', payload: null });
  }, []);

  // Update last activity
  const updateLastActivity = useCallback(() => {
    const timestamp = new Date().toISOString();
    mockAuthService.updateLastActivity();
    dispatch({ type: 'UPDATE_LAST_ACTIVITY', payload: timestamp });
  }, []);

  // Schedule token refresh (mock implementation)
  const scheduleTokenRefresh = useCallback((tokens: TokenPair) => {
    if (refreshTimeoutRef.current) {
      clearTimeout(refreshTimeoutRef.current);
    }

    // Mock token refresh - schedule for 50 minutes (tokens expire in 1 hour)
    const timeUntilRefresh = 50 * 60 * 1000; // 50 minutes

    refreshTimeoutRef.current = setTimeout(async () => {
      try {
        await refreshTokens();
      } catch (error) {
        console.error('Automatic token refresh failed:', error);
        await logout();
      }
    }, timeUntilRefresh);
  }, []);

  // Login function
  const login = useCallback(async (credentials: LoginRequest): Promise<LoginResponse> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });

    try {
      const response = await mockAuthService.login(credentials);

      // Update state
      dispatch({ type: 'SET_USER', payload: response.user });
      dispatch({ type: 'SET_TOKENS', payload: response.tokens });
      dispatch({ type: 'SET_AUTHENTICATED', payload: true });

      // Schedule token refresh
      scheduleTokenRefresh(response.tokens);

      // Update activity
      updateLastActivity();

      return response;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Login failed';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, [scheduleTokenRefresh, updateLastActivity]);

  // Register function
  const register = useCallback(async (userData: RegisterRequest): Promise<RegisterResponse> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });

    try {
      const response = await mockAuthService.register(userData);

      // Update state
      dispatch({ type: 'SET_USER', payload: response.user });
      dispatch({ type: 'SET_TOKENS', payload: response.tokens });
      dispatch({ type: 'SET_AUTHENTICATED', payload: true });

      // Schedule token refresh
      scheduleTokenRefresh(response.tokens);

      // Update activity
      updateLastActivity();

      return response;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Registration failed';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, [scheduleTokenRefresh, updateLastActivity]);

  // Refresh tokens function
  const refreshTokens = useCallback(async (): Promise<TokenPair> => {
    try {
      const response = await mockAuthService.refreshTokens();

      // Update state
      dispatch({ type: 'SET_TOKENS', payload: response.tokens });

      // Update user if provided
      if (response.user) {
        dispatch({ type: 'SET_USER', payload: response.user });
      }

      // Schedule next refresh
      scheduleTokenRefresh(response.tokens);

      // Update activity
      updateLastActivity();

      return response.tokens;
    } catch (error) {
      // If refresh fails, logout user
      await logout();
      throw error;
    }
  }, [scheduleTokenRefresh, updateLastActivity]);

  // Switch role function
  const switchRole = useCallback(async (targetRole: UserRole): Promise<SwitchRoleResponse> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });

    try {
      const response = await mockAuthService.switchRole({ targetRole });

      // Update state
      dispatch({ type: 'SET_USER', payload: response.user });
      dispatch({ type: 'SET_TOKENS', payload: response.tokens });

      // Schedule token refresh
      scheduleTokenRefresh(response.tokens);

      // Update activity
      updateLastActivity();

      return response;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Role switch failed';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, [scheduleTokenRefresh, updateLastActivity]);

  // Update profile function
  const updateProfile = useCallback(async (updates: Partial<User>): Promise<User> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });

    try {
      const updatedUser = await mockAuthService.updateProfile(updates);

      // Update state
      dispatch({ type: 'SET_USER', payload: updatedUser });

      // Update activity
      updateLastActivity();

      return updatedUser;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Profile update failed';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, [updateLastActivity]);

  // Check auth status function
  const checkAuthStatus = useCallback(async (): Promise<boolean> => {
    try {
      const { isAuthenticated, user } = await mockAuthService.checkAuthStatus();
      
      if (!isAuthenticated || !user) {
        dispatch({ type: 'CLEAR_AUTH' });
        return false;
      }

      // Update state with current user data
      dispatch({ type: 'SET_USER', payload: user });
      dispatch({ type: 'SET_AUTHENTICATED', payload: true });

      // Get current tokens
      const { tokens } = mockAuthService.getStoredAuthData();
      if (tokens) {
        dispatch({ type: 'SET_TOKENS', payload: tokens });
        scheduleTokenRefresh(tokens);
      }

      return true;
    } catch (error) {
      console.error('Auth status check failed:', error);
      dispatch({ type: 'CLEAR_AUTH' });
      return false;
    }
  }, [scheduleTokenRefresh]);

  // Logout function
  const logout = useCallback(async (): Promise<void> => {
    dispatch({ type: 'SET_LOADING', payload: true });

    try {
      await mockAuthService.logout();
    } finally {
      // Clear timeouts
      if (refreshTimeoutRef.current) {
        clearTimeout(refreshTimeoutRef.current);
        refreshTimeoutRef.current = null;
      }

      // Clear state
      dispatch({ type: 'CLEAR_AUTH' });
    }
  }, []);

  // Initialize auth state on mount
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const { user, tokens, lastActivity } = mockAuthService.getStoredAuthData();
        
        if (user && tokens) {
          // Check if tokens are still valid
          const isAccessTokenValid = mockAuthService.isTokenValid(tokens.accessToken);
          const isRefreshTokenValid = mockAuthService.isTokenValid(tokens.refreshToken);

          if (isAccessTokenValid || isRefreshTokenValid) {
            dispatch({ type: 'SET_USER', payload: user });
            dispatch({ type: 'SET_TOKENS', payload: tokens });
            dispatch({ type: 'SET_AUTHENTICATED', payload: true });
            
            if (lastActivity) {
              dispatch({ type: 'UPDATE_LAST_ACTIVITY', payload: lastActivity });
            }

            // If access token is expired but refresh token is valid, refresh
            if (!isAccessTokenValid && isRefreshTokenValid) {
              await refreshTokens();
            } else if (isAccessTokenValid) {
              // Schedule next refresh
              scheduleTokenRefresh(tokens);
            }

            // Verify auth status
            await checkAuthStatus();
          } else {
            // Tokens are expired, clear auth
            await mockAuthService.logout();
            dispatch({ type: 'CLEAR_AUTH' });
          }
        } else {
          dispatch({ type: 'CLEAR_AUTH' });
        }
      } catch (error) {
        console.error('Auth initialization failed:', error);
        dispatch({ type: 'CLEAR_AUTH' });
      }
    };

    initializeAuth();

    // Set up activity check interval
    activityCheckIntervalRef.current = setInterval(() => {
      if (mockAuthService.isSessionTimedOut()) {
        logout();
      }
    }, 60 * 1000); // Check every minute

    // Listen for cross-tab logout events
    const handleCrossTabLogout = () => {
      dispatch({ type: 'CLEAR_AUTH' });
    };

    window.addEventListener('auth:logout', handleCrossTabLogout);

    // Cleanup
    return () => {
      if (refreshTimeoutRef.current) {
        clearTimeout(refreshTimeoutRef.current);
      }
      if (activityCheckIntervalRef.current) {
        clearInterval(activityCheckIntervalRef.current);
      }
      window.removeEventListener('auth:logout', handleCrossTabLogout);
    };
  }, [checkAuthStatus, logout, refreshTokens, scheduleTokenRefresh]);

  // Update activity on user interaction
  useEffect(() => {
    const handleUserActivity = () => {
      if (state.isAuthenticated) {
        updateLastActivity();
      }
    };

    // Listen for user activity events
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];
    events.forEach(event => {
      document.addEventListener(event, handleUserActivity, { passive: true });
    });

    return () => {
      events.forEach(event => {
        document.removeEventListener(event, handleUserActivity);
      });
    };
  }, [state.isAuthenticated, updateLastActivity]);

  // Context value
  const contextValue: AuthContextValue = {
    ...state,
    login,
    register,
    logout,
    refreshTokens,
    switchRole,
    updateProfile,
    checkAuthStatus,
    clearError,
  };

  return (
    <MockAuthContext.Provider value={contextValue}>
      {children}
    </MockAuthContext.Provider>
  );
};

export default MockAuthProvider;