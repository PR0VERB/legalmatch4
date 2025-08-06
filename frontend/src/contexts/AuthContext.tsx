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
import { AUTH_CONFIG } from '../types/auth';
import { tokenStorage } from '../services/tokenStorage';
import { shouldUseMockAuth } from '../config/mockConfig';

// Import mock implementations
import { MockAuthProvider, MockAuthContext } from './MockAuthContext';
import { useMockAuth } from '../hooks/useMockAuth';

// Auth action types
type AuthAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_USER'; payload: User | null }
  | { type: 'SET_TOKENS'; payload: TokenPair | null }
  | { type: 'SET_AUTHENTICATED'; payload: boolean }
  | { type: 'CLEAR_AUTH' }
  | { type: 'UPDATE_LAST_ACTIVITY'; payload: string };

// Initial auth state
const initialAuthState: AuthState = {
  user: null,
  tokens: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,
  lastActivity: null,
};

// Auth reducer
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
export const AuthContext = createContext<AuthContextValue | null>(null);

// Auth provider props
interface AuthProviderProps {
  children: React.ReactNode;
}

// Real Auth Provider Implementation (original implementation)
const RealAuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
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
    tokenStorage.updateLastActivity();
    dispatch({ type: 'UPDATE_LAST_ACTIVITY', payload: timestamp });
  }, []);

  // Schedule token refresh
  const scheduleTokenRefresh = useCallback((tokens: TokenPair) => {
    if (refreshTimeoutRef.current) {
      clearTimeout(refreshTimeoutRef.current);
    }

    const accessTokenValidation = tokenStorage.validateToken(tokens.accessToken);
    const timeUntilRefresh = Math.max(
      0,
      accessTokenValidation.expiresIn * 1000 - AUTH_CONFIG.TOKEN_REFRESH_THRESHOLD
    );

    refreshTimeoutRef.current = setTimeout(async () => {
      try {
        await refreshTokens();
      } catch (error) {
        console.error('Automatic token refresh failed:', error);
        await logout();
      }
    }, timeUntilRefresh);
  }, []);

  // API call helper
  const apiCall = async <T,>(
    url: string,
    options: RequestInit = {}
  ): Promise<T> => {
    const authHeader = tokenStorage.getAuthorizationHeader();
    
    const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || '/api/v1'}${url}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(authHeader && { Authorization: authHeader }),
        ...options.headers,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
    }

    return response.json();
  };

  // Login function
  const login = useCallback(async (credentials: LoginRequest): Promise<LoginResponse> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });

    try {
      const response = await apiCall<LoginResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials),
      });

      // Store tokens and user data
      tokenStorage.storeTokens(response.tokens);
      tokenStorage.storeUser(response.user);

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
      const response = await apiCall<RegisterResponse>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(userData),
      });

      // Store tokens and user data
      tokenStorage.storeTokens(response.tokens);
      tokenStorage.storeUser(response.user);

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
    const refreshToken = tokenStorage.getRefreshToken();
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    try {
      const response = await apiCall<RefreshTokenResponse>('/auth/refresh', {
        method: 'POST',
        body: JSON.stringify({ refreshToken }),
      });

      // Store new tokens
      tokenStorage.storeTokens(response.tokens);

      // Update state
      dispatch({ type: 'SET_TOKENS', payload: response.tokens });

      // Update user if provided
      if (response.user) {
        tokenStorage.storeUser(response.user);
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
      const response = await apiCall<SwitchRoleResponse>('/auth/switch-role', {
        method: 'POST',
        body: JSON.stringify({ targetRole } as SwitchRoleRequest),
      });

      // Store updated tokens and user data
      tokenStorage.storeTokens(response.tokens);
      tokenStorage.storeUser(response.user);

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
      const response = await apiCall<{ user: User }>('/auth/me', {
        method: 'PATCH',
        body: JSON.stringify(updates),
      });

      // Store updated user data
      tokenStorage.storeUser(response.user);

      // Update state
      dispatch({ type: 'SET_USER', payload: response.user });

      // Update activity
      updateLastActivity();

      return response.user;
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
      const authStatus = tokenStorage.getAuthStatus();
      
      if (!authStatus.isAuthenticated) {
        dispatch({ type: 'CLEAR_AUTH' });
        return false;
      }

      // If access token is expired but refresh token is valid, try to refresh
      if (!authStatus.hasValidAccessToken && authStatus.hasValidRefreshToken) {
        await refreshTokens();
        return true;
      }

      // If we have valid tokens, verify with server
      if (authStatus.hasValidAccessToken) {
        try {
          const response = await apiCall<{ user: User }>('/auth/me');
          
          // Update user data if it has changed
          if (response.user) {
            tokenStorage.storeUser(response.user);
            dispatch({ type: 'SET_USER', payload: response.user });
          }

          return true;
        } catch (error) {
          // If server verification fails, try to refresh tokens
          if (authStatus.hasValidRefreshToken) {
            await refreshTokens();
            return true;
          }
          
          // If refresh also fails, logout
          await logout();
          return false;
        }
      }

      return authStatus.isAuthenticated;
    } catch (error) {
      console.error('Auth status check failed:', error);
      dispatch({ type: 'CLEAR_AUTH' });
      return false;
    }
  }, [refreshTokens]);

  // Logout function
  const logout = useCallback(async (): Promise<void> => {
    dispatch({ type: 'SET_LOADING', payload: true });

    try {
      // Try to notify server about logout (best effort)
      try {
        await apiCall('/auth/logout', { method: 'POST' });
      } catch (error) {
        // Ignore server errors during logout
        console.warn('Server logout failed:', error);
      }
    } finally {
      // Clear all stored data
      tokenStorage.clearAll();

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
        const authStatus = tokenStorage.getAuthStatus();
        
        if (authStatus.isAuthenticated && authStatus.user) {
          dispatch({ type: 'SET_USER', payload: authStatus.user });
          dispatch({ type: 'SET_TOKENS', payload: tokenStorage.getTokens() });
          dispatch({ type: 'SET_AUTHENTICATED', payload: true });

          // Check if we need to refresh tokens
          if (authStatus.shouldRefresh) {
            await refreshTokens();
          } else if (authStatus.hasValidAccessToken) {
            // Schedule next refresh
            const tokens = tokenStorage.getTokens();
            if (tokens) {
              scheduleTokenRefresh(tokens);
            }
          }

          // Verify auth status with server
          await checkAuthStatus();
        } else {
          dispatch({ type: 'CLEAR_AUTH' });
        }
      } catch (error) {
        console.error('Auth initialization failed:', error);
        dispatch({ type: 'CLEAR_AUTH' });
      }
    };

    initializeAuth();

    // Initialize storage listener for cross-tab synchronization
    tokenStorage.initializeStorageListener();

    // Set up activity check interval
    activityCheckIntervalRef.current = setInterval(() => {
      if (tokenStorage.isSessionTimedOut()) {
        logout();
      }
    }, AUTH_CONFIG.ACTIVITY_CHECK_INTERVAL);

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
      tokenStorage.removeStorageListener();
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
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

// Unified Auth Provider that switches between mock and real implementations
export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  // Use mock auth if configured
  if (shouldUseMockAuth()) {
    return <MockAuthProvider>{children}</MockAuthProvider>;
  }

  // Use real auth implementation
  return <RealAuthProvider>{children}</RealAuthProvider>;
};

export default AuthProvider;