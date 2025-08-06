/**
 * Frontend Authentication Tests for Supabase Integration
 * 
 * This module provides comprehensive tests for frontend authentication flows
 * to validate the authentication context with dual providers, login/logout flows,
 * role switching, session management, and error handling scenarios.
 */

import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { renderHook } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import { AuthProvider, useAuth } from '../../contexts/AuthContext';
import { tokenStorage } from '../../services/tokenStorage';
import type { User, TokenPair, UserRole } from '../../types/auth';

// Mock dependencies
vi.mock('../../services/tokenStorage');
vi.mock('../../services/api');

// Mock fetch for API calls
const mockFetch = vi.fn();
global.fetch = mockFetch;

// Test utilities
const mockUser: User = {
  id: 'test-user-id',
  email: 'test@example.com',
  firstName: 'Test',
  lastName: 'User',
  phone: '+1234567890',
  userType: 'CONSUMER' as UserRole,
  emailVerified: true,
  phoneVerified: false,
  isActive: true,
  createdAt: '2024-01-01T00:00:00Z'
};

const mockTokens: TokenPair = {
  accessToken: 'mock-access-token',
  refreshToken: 'mock-refresh-token',
  tokenType: 'bearer'
};

const mockSupabaseUser: User = {
  ...mockUser,
  id: 'supabase-user-id',
  email: 'supabase@example.com'
};

const mockLegacyUser: User = {
  ...mockUser,
  id: 'legacy-user-id',
  email: 'legacy@example.com'
};

// Test wrapper component
const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AuthProvider>{children}</AuthProvider>
);

describe('Supabase Authentication Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetch.mockClear();
    localStorage.clear();
    sessionStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('AuthContext with Dual Providers', () => {
    it('should initialize with default state', () => {
      const { result } = renderHook(() => useAuth(), { wrapper: TestWrapper });

      expect(result.current.user).toBeNull();
      expect(result.current.tokens).toBeNull();
      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.isLoading).toBe(true);
      expect(result.current.error).toBeNull();
    });

    it('should load existing tokens on initialization', async () => {
      // Mock existing tokens in storage
      vi.mocked(tokenStorage.getTokens).mockReturnValue(mockTokens);
      
      // Mock successful token validation
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ valid: true, user: mockUser })
      });

      const { result } = renderHook(() => useAuth(), { wrapper: TestWrapper });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.isAuthenticated).toBe(true);
      expect(result.current.user).toEqual(mockUser);
      expect(result.current.tokens).toEqual(mockTokens);
    });

    it('should handle invalid stored tokens', async () => {
      // Mock existing tokens in storage
      vi.mocked(tokenStorage.getTokens).mockReturnValue(mockTokens);
      
      // Mock token validation failure
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 401,
        json: async () => ({ error: 'Invalid token' })
      });

      const { result } = renderHook(() => useAuth(), { wrapper: TestWrapper });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.user).toBeNull();
      expect(result.current.tokens).toBeNull();
      expect(tokenStorage.clearTokens).toHaveBeenCalled();
    });
  });

  describe('Login/Logout Flows with Both Systems', () => {
    it('should handle successful Supabase login', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper: TestWrapper });

      // Mock successful login response
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: {
            accessToken: mockTokens.accessToken,
            refreshToken: mockTokens.refreshToken,
            tokenType: mockTokens.tokenType,
            user: mockSupabaseUser
          }
        })
      });

      await act(async () => {
        await result.current.login({
          email: 'supabase@example.com',
          password: 'password123'
        });
      });

      expect(result.current.isAuthenticated).toBe(true);
      expect(result.current.user).toEqual(mockSupabaseUser);
      expect(result.current.tokens).toEqual(mockTokens);
      expect(tokenStorage.setTokens).toHaveBeenCalledWith(mockTokens);
    });

    it('should handle successful legacy login fallback', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper: TestWrapper });

      // Mock login response with legacy fallback
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: {
            accessToken: mockTokens.accessToken,
            refreshToken: mockTokens.refreshToken,
            tokenType: mockTokens.tokenType,
            user: mockLegacyUser
          }
        })
      });

      await act(async () => {
        await result.current.login({
          email: 'legacy@example.com',
          password: 'password123'
        });
      });

      expect(result.current.isAuthenticated).toBe(true);
      expect(result.current.user).toEqual(mockLegacyUser);
      expect(result.current.tokens).toEqual(mockTokens);
    });

    it('should handle login failure', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper: TestWrapper });

      // Mock login failure
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 401,
        json: async () => ({
          success: false,
          error: 'Invalid credentials'
        })
      });

      await act(async () => {
        try {
          await result.current.login({
            email: 'test@example.com',
            password: 'wrongpassword'
          });
        } catch (error) {
          // Expected to throw
        }
      });

      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.user).toBeNull();
      expect(result.current.error).toBe('Invalid credentials');
    });

    it('should handle successful logout', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper: TestWrapper });

      // Set initial authenticated state
      await act(async () => {
        result.current.setUser(mockUser);
        result.current.setTokens(mockTokens);
        result.current.setAuthenticated(true);
      });

      // Mock successful logout
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          message: 'Successfully logged out'
        })
      });

      await act(async () => {
        await result.current.logout();
      });

      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.user).toBeNull();
      expect(result.current.tokens).toBeNull();
      expect(tokenStorage.clearTokens).toHaveBeenCalled();
    });

    it('should handle logout failure gracefully', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper: TestWrapper });

      // Set initial authenticated state
      await act(async () => {
        result.current.setUser(mockUser);
        result.current.setTokens(mockTokens);
        result.current.setAuthenticated(true);
      });

      // Mock logout failure
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: async () => ({
          success: false,
          error: 'Logout failed'
        })
      });

      await act(async () => {
        await result.current.logout();
      });

      // Should still clear local state even if server logout fails
      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.user).toBeNull();
      expect(result.current.tokens).toBeNull();
      expect(tokenStorage.clearTokens).toHaveBeenCalled();
    });
  });

  describe('Registration Flows', () => {
    it('should handle successful registration with Supabase', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper: TestWrapper });

      const registrationData = {
        email: 'newuser@example.com',
        password: 'password123',
        firstName: 'New',
        lastName: 'User',
        phone: '+1234567890',
        userType: 'CONSUMER' as UserRole
      };

      // Mock successful registration
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: async () => ({
          accessToken: mockTokens.accessToken,
          refreshToken: mockTokens.refreshToken,
          tokenType: mockTokens.tokenType,
          user: {
            ...mockUser,
            email: registrationData.email,
            firstName: registrationData.firstName,
            lastName: registrationData.lastName
          }
        })
      });

      await act(async () => {
        await result.current.register(registrationData);
      });

      expect(result.current.isAuthenticated).toBe(true);
      expect(result.current.user?.email).toBe(registrationData.email);
      expect(result.current.tokens).toEqual(mockTokens);
    });

    it('should handle registration failure', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper: TestWrapper });

      const registrationData = {
        email: 'existing@example.com',
        password: 'password123',
        firstName: 'Existing',
        lastName: 'User',
        userType: 'CONSUMER' as UserRole
      };

      // Mock registration failure
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 409,
        json: async () => ({
          error: 'Email already exists'
        })
      });

      await act(async () => {
        try {
          await result.current.register(registrationData);
        } catch (error) {
          // Expected to throw
        }
      });

      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.error).toBe('Email already exists');
    });
  });

  describe('Role Switching and Session Management', () => {
    it('should handle successful role switching', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper: TestWrapper });

      // Set initial authenticated state with multi-role user
      const multiRoleUser = {
        ...mockUser,
        userType: 'CONSUMER' as UserRole,
        availableRoles: ['CONSUMER', 'LAWYER']
      };

      await act(async () => {
        result.current.setUser(multiRoleUser);
        result.current.setTokens(mockTokens);
        result.current.setAuthenticated(true);
      });

      // Mock successful role switch
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          accessToken: 'new-lawyer-token',
          refreshToken: 'new-refresh-token',
          tokenType: 'bearer',
          user: {
            ...multiRoleUser,
            userType: 'LAWYER' as UserRole
          }
        })
      });

      await act(async () => {
        await result.current.switchRole({ newRole: 'LAWYER' });
      });

      expect(result.current.user?.userType).toBe('LAWYER');
      expect(result.current.tokens?.accessToken).toBe('new-lawyer-token');
    });

    it('should handle role switching failure', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper: TestWrapper });

      // Set initial authenticated state
      await act(async () => {
        result.current.setUser(mockUser);
        result.current.setTokens(mockTokens);
        result.current.setAuthenticated(true);
      });

      // Mock role switch failure
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 403,
        json: async () => ({
          error: 'Role switch not allowed'
        })
      });

      await act(async () => {
        try {
          await result.current.switchRole({ newRole: 'ADMIN' });
        } catch (error) {
          // Expected to throw
        }
      });

      expect(result.current.user?.userType).toBe('CONSUMER'); // Should remain unchanged
      expect(result.current.error).toBe('Role switch not allowed');
    });

    it('should handle token refresh', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper: TestWrapper });

      // Set initial authenticated state
      await act(async () => {
        result.current.setUser(mockUser);
        result.current.setTokens(mockTokens);
        result.current.setAuthenticated(true);
      });

      // Mock successful token refresh
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          accessToken: 'new-access-token',
          tokenType: 'bearer'
        })
      });

      await act(async () => {
        await result.current.refreshToken();
      });

      expect(result.current.tokens?.accessToken).toBe('new-access-token');
      expect(result.current.isAuthenticated).toBe(true);
    });

    it('should handle token refresh failure', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper: TestWrapper });

      // Set initial authenticated state
      await act(async () => {
        result.current.setUser(mockUser);
        result.current.setTokens(mockTokens);
        result.current.setAuthenticated(true);
      });

      // Mock token refresh failure
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 401,
        json: async () => ({
          error: 'Refresh token expired'
        })
      });

      await act(async () => {
        try {
          await result.current.refreshToken();
        } catch (error) {
          // Expected to throw
        }
      });

      // Should logout user on refresh failure
      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.user).toBeNull();
      expect(result.current.tokens).toBeNull();
    });

    it('should update last activity timestamp', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper: TestWrapper });

      const initialTime = new Date().toISOString();

      await act(async () => {
        result.current.updateLastActivity();
      });

      expect(result.current.lastActivity).toBeDefined();
      expect(new Date(result.current.lastActivity!).getTime()).toBeGreaterThanOrEqual(
        new Date(initialTime).getTime()
      );
    });
  });

  describe('Error Handling and Fallback Scenarios', () => {
    it('should handle network errors gracefully', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper: TestWrapper });

      // Mock network error
      mockFetch.mockRejectedValueOnce(new Error('Network error'));

      await act(async () => {
        try {
          await result.current.login({
            email: 'test@example.com',
            password: 'password123'
          });
        } catch (error) {
          // Expected to throw
        }
      });

      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.error).toBe('Network error');
    });

    it('should handle API timeout errors', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper: TestWrapper });

      // Mock timeout error
      mockFetch.mockImplementationOnce(() => 
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Request timeout')), 100)
        )
      );

      await act(async () => {
        try {
          await result.current.login({
            email: 'test@example.com',
            password: 'password123'
          });
        } catch (error) {
          // Expected to throw
        }
      });

      expect(result.current.error).toBe('Request timeout');
    });

    it('should handle malformed API responses', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper: TestWrapper });

      // Mock malformed response
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ invalid: 'response' })
      });

      await act(async () => {
        try {
          await result.current.login({
            email: 'test@example.com',
            password: 'password123'
          });
        } catch (error) {
          // Expected to throw
        }
      });

      expect(result.current.isAuthenticated).toBe(false);
    });

    it('should handle Supabase service unavailable with legacy fallback', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper: TestWrapper });

      // Mock Supabase failure with legacy fallback
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: {
            accessToken: mockTokens.accessToken,
            refreshToken: mockTokens.refreshToken,
            tokenType: mockTokens.tokenType,
            user: mockLegacyUser,
            authMethod: 'legacy_fallback'
          }
        })
      });

      await act(async () => {
        await result.current.login({
          email: 'legacy@example.com',
          password: 'password123'
        });
      });

      expect(result.current.isAuthenticated).toBe(true);
      expect(result.current.user).toEqual(mockLegacyUser);
    });

    it('should clear error state on successful operations', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper: TestWrapper });

      // Set initial error state
      await act(async () => {
        result.current.setError('Previous error');
      });

      expect(result.current.error).toBe('Previous error');

      // Mock successful login
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: {
            accessToken: mockTokens.accessToken,
            refreshToken: mockTokens.refreshToken,
            tokenType: mockTokens.tokenType,
            user: mockUser
          }
        })
      });

      await act(async () => {
        await result.current.login({
          email: 'test@example.com',
          password: 'password123'
        });
      });

      expect(result.current.error).toBeNull();
      expect(result.current.isAuthenticated).toBe(true);
    });
  });

  describe('Session Persistence and Recovery', () => {
    it('should persist session across page reloads', async () => {
      // Mock tokens in storage
      vi.mocked(tokenStorage.getTokens).mockReturnValue(mockTokens);
      
      // Mock successful token validation
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ valid: true, user: mockUser })
      });

      const { result } = renderHook(() => useAuth(), { wrapper: TestWrapper });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.isAuthenticated).toBe(true);
      expect(result.current.user).toEqual(mockUser);
      expect(result.current.tokens).toEqual(mockTokens);
    });

    it('should handle corrupted token storage', async () => {
      // Mock corrupted tokens
      vi.mocked(tokenStorage.getTokens).mockReturnValue(null);

      const { result } = renderHook(() => useAuth(), { wrapper: TestWrapper });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.user).toBeNull();
      expect(result.current.tokens).toBeNull();
    });

    it('should handle session expiration gracefully', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper: TestWrapper });

      // Set initial authenticated state
      await act(async () => {
        result.current.setUser(mockUser);
        result.current.setTokens(mockTokens);
        result.current.setAuthenticated(true);
      });

      // Mock session expiration
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 401,
        json: async () => ({
          error: 'Session expired'
        })
      });

      // Simulate API call that triggers session check
      await act(async () => {
        try {
          await result.current.validateSession();
        } catch (error) {
          // Expected to throw
        }
      });

      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.user).toBeNull();
      expect(result.current.tokens).toBeNull();
    });
  });

  describe('Performance and Optimization', () => {
    it('should debounce rapid authentication requests', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper: TestWrapper });

      // Mock successful login
      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => ({
          success: true,
          data: {
            accessToken: mockTokens.accessToken,
            refreshToken: mockTokens.refreshToken,
            tokenType: mockTokens.tokenType,
            user: mockUser
          }
        })
      });

      // Make multiple rapid login requests
      await act(async () => {
        const promises = Array(5).fill(null).map(() => 
          result.current.login({
            email: 'test@example.com',
            password: 'password123'
          })
        );
        
        await Promise.allSettled(promises);
      });

      // Should only make one actual API call due to debouncing
      expect(mockFetch).toHaveBeenCalledTimes(1);
    });

    it('should cache user data appropriately', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper: TestWrapper });

      // Set user data
      await act(async () => {
        result.current.setUser(mockUser);
      });

      // Multiple accesses should return the same object reference
      const user1 = result.current.user;
      const user2 = result.current.user;

      expect(user1).toBe(user2);
      expect(user1).toEqual(mockUser);
    });
  });
});

// Integration tests with components
describe('Authentication Component Integration', () => {
  const LoginComponent: React.FC = () => {
    const { login, isLoading, error } = useAuth();
    const [email, setEmail] = React.useState('');
    const [password, setPassword] = React.useState('');

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      await login({ email, password });
    };

    return (
      <form onSubmit={handleSubmit} data-testid="login-form">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          data-testid="email-input"
          placeholder="Email"
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          data-testid="password-input"
          placeholder="Password"
        />
        <button type="submit" disabled={isLoading} data-testid="login-button">
          {isLoading ? 'Logging in...' : 'Login'}
        </button>
        {error && <div data-testid="error-message">{error}</div>}
      </form>
    );
  };

  it('should handle login form submission', async () => {
    const user = userEvent.setup();

    // Mock successful login
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: {
          accessToken: mockTokens.accessToken,
          refreshToken: mockTokens.refreshToken,
          tokenType: mockTokens.tokenType,
          user: mockUser
        }
      })
    });

    render(
      <TestWrapper>
        <LoginComponent />
      </TestWrapper>
    );

    // Fill in form
    await user.type(screen.getByTestId('email-input'), 'test@example.com');
    await user.type(screen.getByTestId('password-input'), 'password123');

    // Submit form
    await user.click(screen.getByTestId('login-button'));

    // Should show loading state
    expect(screen.getByText('Logging in...')).toBeInTheDocument();

    // Wait for completion
    await waitFor(() => {
      expect(screen.getByText('Login')).toBeInTheDocument();
    });

    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining('/auth/login'),
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          'Content-Type': 'application/json'
        }),
        body: JSON.stringify({
          email: 'test@example.com',
          password: 'password123'
        })
      })
    );
  });

  it('should display error messages', async () => {
    const user = userEvent.setup();

    // Mock login failure
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 401,
      json: async () => ({
        success: false,
        error: 'Invalid credentials'
      })
    });

    render(
      <TestWrapper>
        <LoginComponent />
      </TestWrapper>
    );

    // Fill in form with invalid credentials
    await user.type(screen.getByTestId('email-input'), 'test@example.com');
    await user.type(screen.getByTestId('password-input'), 'wrongpassword');

    // Submit form
    await user.click(screen.getByTestId('login-button'));

    // Wait for error message
    await waitFor(() => {
      expect(screen.getByTestId('error-message')).toHaveTextContent('Invalid credentials');
    });
  });
});