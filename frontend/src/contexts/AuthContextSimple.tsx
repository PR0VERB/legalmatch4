/**
 * Simplified Authentication Context with Supabase Integration
 * 
 * This module provides a simplified authentication context for React applications,
 * supporting both legacy JWT and Supabase authentication during migration.
 */

import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import type {
  AuthStateSimple,
  AuthActionSimple,
  UserSimple,
  TokensSimple,
  LoginRequestSimple,
  RegisterRequestSimple,
  UseAuthSimple,
  LoginResponseSimple,
  RegisterResponseSimple,
  RefreshTokenResponseSimple,
  UserRoleSimple
} from '../types/auth-simple';
import {
  STORAGE_KEYS,
  API_ENDPOINTS
} from '../types/auth-simple';

// Initial auth state (keeping it simple for now)
const initialAuthState: AuthStateSimple = {
  user: null,
  tokens: null,
  supabaseSession: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,
  migrationMode: 'legacy',
  authProvider: 'legacy',
};

// Auth reducer (simplified)
function authReducer(state: AuthStateSimple, action: AuthActionSimple): AuthStateSimple {
  switch (action.type) {
    case 'LOGIN_START':
    case 'REGISTER_START':
      return { ...state, isLoading: true, error: null };
    
    case 'LOGIN_SUCCESS':
    case 'REGISTER_SUCCESS':
      return {
        ...state,
        user: action.payload.user,
        tokens: action.payload.tokens || null,
        supabaseSession: action.payload.supabaseSession || null,
        isAuthenticated: true,
        isLoading: false,
        error: null,
        authProvider: action.payload.provider,
      };
    
    case 'LOGIN_FAILURE':
    case 'REGISTER_FAILURE':
      return {
        ...state,
        user: null,
        tokens: null,
        supabaseSession: null,
        isAuthenticated: false,
        isLoading: false,
        error: action.payload,
      };
    
    case 'LOGOUT':
      return {
        ...initialAuthState,
        isLoading: false,
      };
    
    case 'REFRESH_TOKEN_SUCCESS':
      return {
        ...state,
        tokens: action.payload.tokens || state.tokens,
        supabaseSession: action.payload.supabaseSession || state.supabaseSession,
        error: null,
        authProvider: action.payload.provider,
      };
    
    case 'REFRESH_TOKEN_FAILURE':
      return {
        ...initialAuthState,
        isLoading: false,
      };
    
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    
    case 'CLEAR_ERROR':
      return { ...state, error: null };
    
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    
    default:
      return state;
  }
}

// Create the context
const AuthContextSimple = createContext<UseAuthSimple | null>(null);

// Auth provider props
interface AuthProviderSimpleProps {
  children: React.ReactNode;
  apiBaseUrl?: string;
}

// Token storage utilities
const tokenStorage = {
  getTokens(): TokensSimple | null {
    try {
      const accessToken = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
      const refreshToken = localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
      
      if (accessToken && refreshToken) {
        return {
          access_token: accessToken,
          refresh_token: refreshToken,
          token_type: 'bearer',
          expires_in: 1800 // 30 minutes default
        };
      }
      return null;
    } catch {
      return null;
    }
  },

  setTokens(tokens: TokensSimple): void {
    try {
      localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, tokens.access_token);
      localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, tokens.refresh_token);
    } catch (error) {
      console.error('Failed to store tokens:', error);
    }
  },

  clearTokens(): void {
    try {
      localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
      localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
      localStorage.removeItem(STORAGE_KEYS.USER);
    } catch (error) {
      console.error('Failed to clear tokens:', error);
    }
  },

  getUser(): UserSimple | null {
    try {
      const userStr = localStorage.getItem(STORAGE_KEYS.USER);
      return userStr ? JSON.parse(userStr) : null;
    } catch {
      return null;
    }
  },

  setUser(user: UserSimple): void {
    try {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    } catch (error) {
      console.error('Failed to store user:', error);
    }
  },

  isTokenExpired(token: string): boolean {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const currentTime = Math.floor(Date.now() / 1000);
      return payload.exp < currentTime;
    } catch {
      return true;
    }
  }
};

// API service
const createApiService = (baseUrl: string = '') => ({
  async makeRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${baseUrl}${endpoint}`;
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ detail: 'Request failed' }));
      throw new Error(errorData.detail || `HTTP ${response.status}`);
    }

    return response.json();
  },

  async login(credentials: LoginRequestSimple): Promise<LoginResponseSimple> {
    return this.makeRequest<LoginResponseSimple>(API_ENDPOINTS.LOGIN, {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  },

  async register(userData: RegisterRequestSimple): Promise<RegisterResponseSimple> {
    return this.makeRequest<RegisterResponseSimple>(API_ENDPOINTS.REGISTER, {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },

  async logout(data: { refresh_token?: string } = {}) {
    const tokens = tokenStorage.getTokens();
    return this.makeRequest(API_ENDPOINTS.LOGOUT, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${tokens?.access_token}`,
      },
      body: JSON.stringify(data),
    });
  },

  async refreshToken(refreshToken: string): Promise<RefreshTokenResponseSimple> {
    return this.makeRequest<RefreshTokenResponseSimple>(API_ENDPOINTS.REFRESH, {
      method: 'POST',
      body: JSON.stringify({ refresh_token: refreshToken }),
    });
  },

  async getCurrentUser(): Promise<UserSimple> {
    const tokens = tokenStorage.getTokens();
    if (!tokens) throw new Error('No access token');

    return this.makeRequest<UserSimple>(API_ENDPOINTS.ME, {
      headers: {
        Authorization: `Bearer ${tokens.access_token}`,
      },
    });
  },
});

// Auth provider component
export const AuthProviderSimple: React.FC<AuthProviderSimpleProps> = ({ 
  children, 
  apiBaseUrl = '' 
}) => {
  const [state, dispatch] = useReducer(authReducer, initialAuthState);
  const apiService = createApiService(apiBaseUrl);

  // Initialize auth state from storage
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const storedTokens = tokenStorage.getTokens();
        const storedUser = tokenStorage.getUser();

        if (storedTokens && storedUser) {
          // Check if access token is expired
          if (tokenStorage.isTokenExpired(storedTokens.access_token)) {
            // Try to refresh token
            try {
              const refreshResponse = await apiService.refreshToken(storedTokens.refresh_token);
              const newTokens = {
                ...storedTokens,
                access_token: refreshResponse.access_token,
                expires_in: refreshResponse.expires_in,
              };
              
              tokenStorage.setTokens(newTokens);
              dispatch({
                type: 'LOGIN_SUCCESS',
                payload: { user: storedUser, tokens: newTokens, provider: 'legacy' }
              });
            } catch {
              // Refresh failed, clear auth
              tokenStorage.clearTokens();
              dispatch({ type: 'LOGOUT' });
            }
          } else {
            // Token is still valid
            dispatch({
              type: 'LOGIN_SUCCESS',
              payload: { user: storedUser, tokens: storedTokens, provider: 'legacy' }
            });
          }
        } else {
          dispatch({ type: 'SET_LOADING', payload: false });
        }
      } catch (error) {
        console.error('Auth initialization failed:', error);
        tokenStorage.clearTokens();
        dispatch({ type: 'LOGOUT' });
      }
    };

    initializeAuth();
  }, []);

  // Login function
  const login = useCallback(async (credentials: LoginRequestSimple) => {
    dispatch({ type: 'LOGIN_START' });
    
    try {
      const response = await apiService.login(credentials);
      const tokens: TokensSimple = {
        access_token: response.access_token,
        refresh_token: response.refresh_token,
        token_type: response.token_type,
        expires_in: response.expires_in,
      };

      tokenStorage.setTokens(tokens);
      tokenStorage.setUser(response.user);

      dispatch({
        type: 'LOGIN_SUCCESS',
        payload: { user: response.user, tokens, provider: 'legacy' }
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Login failed';
      dispatch({ type: 'LOGIN_FAILURE', payload: errorMessage });
      throw error;
    }
  }, []);

  // Register function
  const register = useCallback(async (userData: RegisterRequestSimple) => {
    dispatch({ type: 'REGISTER_START' });
    
    try {
      const response = await apiService.register(userData);
      const tokens: TokensSimple = {
        access_token: response.access_token,
        refresh_token: response.refresh_token,
        token_type: response.token_type,
        expires_in: response.expires_in,
      };

      tokenStorage.setTokens(tokens);
      tokenStorage.setUser(response.user);

      dispatch({
        type: 'REGISTER_SUCCESS',
        payload: { user: response.user, tokens, provider: 'legacy' }
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Registration failed';
      dispatch({ type: 'REGISTER_FAILURE', payload: errorMessage });
      throw error;
    }
  }, []);

  // Logout function
  const logout = useCallback(async () => {
    try {
      const tokens = tokenStorage.getTokens();
      if (tokens) {
        await apiService.logout({ refresh_token: tokens.refresh_token });
      }
    } catch (error) {
      console.error('Logout API call failed:', error);
      // Continue with local logout even if API call fails
    } finally {
      tokenStorage.clearTokens();
      dispatch({ type: 'LOGOUT' });
    }
  }, []);

  // Refresh token function
  const refreshToken = useCallback(async () => {
    try {
      const tokens = tokenStorage.getTokens();
      if (!tokens) throw new Error('No refresh token');

      const response = await apiService.refreshToken(tokens.refresh_token);
      const newTokens: TokensSimple = {
        ...tokens,
        access_token: response.access_token,
        expires_in: response.expires_in,
      };

      tokenStorage.setTokens(newTokens);
      dispatch({ type: 'REFRESH_TOKEN_SUCCESS', payload: { tokens: newTokens, provider: 'legacy' } });
    } catch (error) {
      console.error('Token refresh failed:', error);
      tokenStorage.clearTokens();
      dispatch({ type: 'REFRESH_TOKEN_FAILURE' });
      throw error;
    }
  }, []);

  // Switch role function (placeholder for now)
  const switchRole = useCallback(async (targetRole: UserRoleSimple) => {
    try {
      // For now, just update the user role locally
      // TODO: Implement proper role switching with backend
      if (state.user) {
        const updatedUser = { ...state.user, role: targetRole };
        tokenStorage.setUser(updatedUser);
        dispatch({
          type: 'LOGIN_SUCCESS',
          payload: {
            user: updatedUser,
            tokens: state.tokens || undefined,
            provider: state.authProvider === 'dual' ? 'legacy' : state.authProvider
          }
        });
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Role switch failed';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      throw error;
    }
  }, [state.user, state.tokens, state.authProvider]);

  // Migration helpers (placeholders for now)
  const migrateToSupabase = useCallback(async () => {
    throw new Error('Migration to Supabase not yet implemented');
  }, []);

  const checkMigrationStatus = useCallback(async () => {
    return { canMigrate: false, reason: 'Migration not yet implemented' };
  }, []);

  // Clear error function
  const clearError = useCallback(() => {
    dispatch({ type: 'CLEAR_ERROR' });
  }, []);

  // Context value
  const contextValue: UseAuthSimple = {
    user: state.user,
    tokens: state.tokens,
    supabaseSession: state.supabaseSession,
    isAuthenticated: state.isAuthenticated,
    isLoading: state.isLoading,
    error: state.error,
    migrationMode: state.migrationMode,
    authProvider: state.authProvider,
    login,
    register,
    logout,
    refreshToken,
    switchRole,
    migrateToSupabase,
    checkMigrationStatus,
    clearError,
  };

  return (
    <AuthContextSimple.Provider value={contextValue}>
      {children}
    </AuthContextSimple.Provider>
  );
};

// Custom hook to use auth context
export const useAuthSimple = (): UseAuthSimple => {
  const context = useContext(AuthContextSimple);
  if (!context) {
    throw new Error('useAuthSimple must be used within an AuthProviderSimple');
  }
  return context;
};

// Export the context for advanced usage
export { AuthContextSimple };