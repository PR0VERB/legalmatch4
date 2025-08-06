/**
 * Authentication API Service
 * Handles all authentication-related API operations
 */

import { httpClient } from './httpClient';
import { tokenStorage } from './tokenStorage';
import { ErrorHandler, isApiError } from './apiErrors';
import { getTokenExpiration } from '../utils/jwtUtils';
import type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  RefreshTokenRequest,
  RefreshTokenResponse,
  SwitchRoleRequest,
  SwitchRoleResponse,
  UserProfileResponse,
  User,
  UserRole,
  TokenPair,
  AuthError,
} from '../types/auth';

/**
 * Authentication Service Class
 */
export class AuthService {
  private static instance: AuthService;

  private constructor() {}

  /**
   * Get singleton instance
   */
  public static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  /**
   * Login user with email and password
   */
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    try {
      // Backend returns TokenApiResponse with nested data structure
      const apiResponse = await httpClient.post<{
        success: boolean;
        message: string;
        data: {
          accessToken: string;
          refreshToken: string;
          tokenType: string;
          user: any;
        };
      }>('/auth/login', credentials);
      
      // Extract data from the nested response
      const { data } = apiResponse;
      
      // Transform backend response to frontend expected format
      const tokens = {
        accessToken: {
          token: data.accessToken,
          expiresAt: getTokenExpiration(data.accessToken) || new Date(Date.now() + 15 * 60 * 1000).toISOString(),
          type: 'access' as const
        },
        refreshToken: {
          token: data.refreshToken,
          expiresAt: getTokenExpiration(data.refreshToken) || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          type: 'refresh' as const
        }
      };
      
      // Transform user data to match frontend types
      const user = {
        id: data.user.id,
        email: data.user.email,
        firstName: data.user.firstName,
        lastName: data.user.lastName,
        roles: [data.user.userType], // Backend sends userType, frontend expects roles array
        currentRole: data.user.userType,
        isActive: data.user.isActive,
        isVerified: data.user.emailVerified,
        createdAt: data.user.createdAt,
        updatedAt: data.user.createdAt, // Use createdAt as fallback
        phoneNumber: data.user.phone
      };
      
      // Store tokens and user data
      tokenStorage.storeTokens(tokens);
      tokenStorage.storeUser(user);
      
      // Dispatch login event
      window.dispatchEvent(new CustomEvent('auth:login', {
        detail: { user }
      }));
      
      // Return in expected format
      return {
        user,
        tokens,
        message: apiResponse.message
      };
    } catch (error) {
      ErrorHandler.logError(error, 'AuthService.login');
      throw error;
    }
  }

  /**
   * Register new user
   */
  async register(userData: RegisterRequest): Promise<RegisterResponse> {
    try {
      // Backend returns TokenResponse directly for register (not wrapped in TokenApiResponse)
      const response = await httpClient.post<{
        accessToken: string;
        refreshToken: string;
        tokenType: string;
        user: any;
      }>('/auth/register', userData);
      
      // Transform backend response to frontend expected format
      const tokens = {
        accessToken: {
          token: response.accessToken,
          expiresAt: getTokenExpiration(response.accessToken) || new Date(Date.now() + 15 * 60 * 1000).toISOString(),
          type: 'access' as const
        },
        refreshToken: {
          token: response.refreshToken,
          expiresAt: getTokenExpiration(response.refreshToken) || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          type: 'refresh' as const
        }
      };
      
      // Transform user data to match frontend types
      const user = {
        id: response.user.id,
        email: response.user.email,
        firstName: response.user.firstName,
        lastName: response.user.lastName,
        roles: [response.user.userType], // Backend sends userType, frontend expects roles array
        currentRole: response.user.userType,
        isActive: response.user.isActive,
        isVerified: response.user.emailVerified,
        createdAt: response.user.createdAt,
        updatedAt: response.user.createdAt, // Use createdAt as fallback
        phoneNumber: response.user.phone
      };
      
      // Store tokens and user data
      tokenStorage.storeTokens(tokens);
      tokenStorage.storeUser(user);
      
      // Dispatch registration event
      window.dispatchEvent(new CustomEvent('auth:register', {
        detail: { user }
      }));
      
      // Return in expected format
      return {
        user,
        tokens,
        message: "Registration successful"
      };
    } catch (error) {
      ErrorHandler.logError(error, 'AuthService.register');
      throw error;
    }
  }

  /**
   * Refresh access token using refresh token
   */
  async refreshTokens(): Promise<TokenPair> {
    try {
      const refreshToken = tokenStorage.getRefreshToken();
      
      if (!refreshToken) {
        throw new Error('No refresh token available');
      }

      const request: RefreshTokenRequest = { refreshToken };
      const response = await httpClient.post<RefreshTokenResponse>('/auth/refresh', request);
      
      // Store new tokens
      tokenStorage.storeTokens(response.tokens);
      
      // Update user data if provided
      if (response.user) {
        tokenStorage.storeUser(response.user);
      }
      
      return response.tokens;
    } catch (error) {
      ErrorHandler.logError(error, 'AuthService.refreshTokens');
      
      // Clear tokens on refresh failure
      tokenStorage.clearAll();
      
      // Dispatch logout event
      window.dispatchEvent(new CustomEvent('auth:logout', {
        detail: { reason: 'token_refresh_failed' }
      }));
      
      throw error;
    }
  }

  /**
   * Get current user profile
   */
  async getCurrentUser(): Promise<User> {
    try {
      const response = await httpClient.get<UserProfileResponse>('/auth/me');
      
      // Update stored user data
      tokenStorage.storeUser(response.user);
      
      return response.user;
    } catch (error) {
      ErrorHandler.logError(error, 'AuthService.getCurrentUser');
      throw error;
    }
  }

  /**
   * Switch user role
   */
  async switchRole(targetRole: UserRole): Promise<SwitchRoleResponse> {
    try {
      const request: SwitchRoleRequest = { targetRole };
      const response = await httpClient.post<SwitchRoleResponse>('/auth/switch-role', request);
      
      // Store new tokens and updated user data
      tokenStorage.storeTokens(response.tokens);
      tokenStorage.storeUser(response.user);
      
      // Dispatch role switch event
      window.dispatchEvent(new CustomEvent('auth:role-switch', {
        detail: { 
          user: response.user,
          previousRole: tokenStorage.getUser()?.currentRole,
          newRole: targetRole
        }
      }));
      
      return response;
    } catch (error) {
      ErrorHandler.logError(error, 'AuthService.switchRole');
      throw error;
    }
  }

  /**
   * Logout user
   */
  async logout(): Promise<void> {
    try {
      // Get current user before clearing tokens
      const currentUser = tokenStorage.getUser();
      
      // Call logout endpoint
      await httpClient.post('/auth/logout');
      
      // Clear all stored data
      tokenStorage.clearAll();
      
      // Dispatch logout event
      window.dispatchEvent(new CustomEvent('auth:logout', {
        detail: { 
          reason: 'user_initiated',
          user: currentUser
        }
      }));
    } catch (error) {
      // Even if logout API call fails, clear local data
      tokenStorage.clearAll();
      
      ErrorHandler.logError(error, 'AuthService.logout');
      
      // Still dispatch logout event
      window.dispatchEvent(new CustomEvent('auth:logout', {
        detail: { reason: 'user_initiated' }
      }));
      
      // Don't throw error for logout - always succeed locally
    }
  }

  /**
   * Update user profile
   */
  async updateProfile(updates: Partial<User>): Promise<User> {
    try {
      const response = await httpClient.put<UserProfileResponse>('/auth/profile', updates);
      
      // Update stored user data
      tokenStorage.storeUser(response.user);
      
      // Dispatch profile update event
      window.dispatchEvent(new CustomEvent('auth:profile-updated', {
        detail: { user: response.user }
      }));
      
      return response.user;
    } catch (error) {
      ErrorHandler.logError(error, 'AuthService.updateProfile');
      throw error;
    }
  }

  /**
   * Check authentication status
   */
  async checkAuthStatus(): Promise<boolean> {
    try {
      // First check local storage
      if (!tokenStorage.isAuthenticated()) {
        return false;
      }

      // If access token is expired but refresh token is valid, try to refresh
      if (!tokenStorage.isAccessTokenValid() && tokenStorage.isRefreshTokenValid()) {
        try {
          await this.refreshTokens();
          return true;
        } catch (error) {
          return false;
        }
      }

      // If access token is valid, verify with server
      if (tokenStorage.isAccessTokenValid()) {
        try {
          await this.getCurrentUser();
          return true;
        } catch (error) {
          // If server rejects token, clear local data
          if (isApiError(error) && error.status === 401) {
            tokenStorage.clearAll();
          }
          return false;
        }
      }

      return false;
    } catch (error) {
      ErrorHandler.logError(error, 'AuthService.checkAuthStatus');
      return false;
    }
  }

  /**
   * Validate password strength
   */
  validatePassword(password: string): {
    isValid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];
    
    if (password.length < 8) {
      errors.push('Password must be at least 8 characters long');
    }
    
    if (!/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }
    
    if (!/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }
    
    if (!/\d/.test(password)) {
      errors.push('Password must contain at least one number');
    }
    
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      errors.push('Password must contain at least one special character');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Validate email format
   */
  validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Get stored user data
   */
  getStoredUser(): User | null {
    return tokenStorage.getUser();
  }

  /**
   * Get stored tokens
   */
  getStoredTokens(): TokenPair | null {
    return tokenStorage.getTokens();
  }

  /**
   * Check if user is authenticated (local check only)
   */
  isAuthenticated(): boolean {
    return tokenStorage.isAuthenticated();
  }

  /**
   * Get detailed authentication status
   */
  getAuthStatus() {
    return tokenStorage.getAuthStatus();
  }

  /**
   * Clear all authentication data
   */
  clearAuthData(): void {
    tokenStorage.clearAll();
    
    // Dispatch logout event
    window.dispatchEvent(new CustomEvent('auth:logout', {
      detail: { reason: 'data_cleared' }
    }));
  }

  /**
   * Handle authentication errors
   */
  handleAuthError(error: any): AuthError {
    if (isApiError(error)) {
      return {
        code: error.code,
        message: error.getUserMessage(),
        details: error.details
      };
    }
    
    return {
      code: 'UNKNOWN_ERROR',
      message: 'An unexpected error occurred',
      details: { originalError: error.message }
    };
  }

  /**
   * Setup cross-tab synchronization
   */
  setupCrossTabSync(): void {
    tokenStorage.initializeStorageListener();
    
    // Listen for auth events from other tabs
    window.addEventListener('auth:logout', (event: any) => {
      if (event.detail?.reason === 'cross_tab_logout') {
        // Handle logout from another tab
        this.clearAuthData();
      }
    });
  }

  /**
   * Cleanup cross-tab synchronization
   */
  cleanupCrossTabSync(): void {
    tokenStorage.removeStorageListener();
  }

  /**
   * Check if user has specific role
   */
  hasRole(role: UserRole): boolean {
    const user = this.getStoredUser();
    return user?.roles?.includes(role) ?? false;
  }

  /**
   * Check if user can switch to specific role
   */
  canSwitchToRole(targetRole: UserRole): boolean {
    const user = this.getStoredUser();
    return this.hasRole(targetRole) && user?.currentRole !== targetRole;
  }

  /**
   * Get available roles for current user
   */
  getAvailableRoles(): UserRole[] {
    const user = this.getStoredUser();
    return user?.roles ?? [];
  }

  /**
   * Get current user role
   */
  getCurrentRole(): UserRole | null {
    const user = this.getStoredUser();
    return user?.currentRole ?? null;
  }
}

// Export singleton instance
export const authService = AuthService.getInstance();

// Export default
export default authService;