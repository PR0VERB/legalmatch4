/**
 * Authentication Service Integration Tests
 * Tests the integration between authService, httpClient, tokenStorage, and apiErrors
 */

import { authService } from '../authService';
import { httpClient } from '../httpClient';
import { tokenStorage } from '../tokenStorage';
import { ErrorHandler, ApiError } from '../apiErrors';
import type { LoginRequest, RegisterRequest, User, UserRole } from '../../types/auth';

// Mock data for testing
const mockUser: User = {
  id: '123',
  email: 'test@example.com',
  firstName: 'John',
  lastName: 'Doe',
  roles: ['CONSUMER', 'LAWYER'],
  currentRole: 'CONSUMER',
  isActive: true,
  isVerified: true,
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z'
};

const mockTokens = {
  accessToken: {
    token: 'mock-access-token',
    expiresAt: new Date(Date.now() + 3600000).toISOString(), // 1 hour from now
    type: 'access' as const
  },
  refreshToken: {
    token: 'mock-refresh-token',
    expiresAt: new Date(Date.now() + 86400000).toISOString(), // 24 hours from now
    type: 'refresh' as const
  }
};

const mockLoginRequest: LoginRequest = {
  email: 'test@example.com',
  password: 'TestPassword123!',
  rememberMe: true
};

const mockRegisterRequest: RegisterRequest = {
  email: 'newuser@example.com',
  password: 'TestPassword123!',
  firstName: 'Jane',
  lastName: 'Smith',
  role: 'CONSUMER',
  acceptTerms: true
};

/**
 * Test Suite: Authentication Service Integration
 */
describe('AuthService Integration Tests', () => {
  
  beforeEach(() => {
    // Clear any existing data
    tokenStorage.clearAll();
    
    // Reset any mocks
    jest.clearAllMocks();
  });

  describe('Service Initialization', () => {
    test('should create singleton instances', () => {
      expect(authService).toBeDefined();
      expect(httpClient).toBeDefined();
      expect(tokenStorage).toBeDefined();
    });

    test('should have all required methods', () => {
      expect(typeof authService.login).toBe('function');
      expect(typeof authService.register).toBe('function');
      expect(typeof authService.logout).toBe('function');
      expect(typeof authService.refreshTokens).toBe('function');
      expect(typeof authService.switchRole).toBe('function');
      expect(typeof authService.getCurrentUser).toBe('function');
      expect(typeof authService.checkAuthStatus).toBe('function');
    });
  });

  describe('Token Storage Integration', () => {
    test('should store and retrieve tokens correctly', () => {
      // Store tokens
      tokenStorage.storeTokens(mockTokens);
      tokenStorage.storeUser(mockUser);

      // Verify storage
      const storedTokens = tokenStorage.getTokens();
      const storedUser = tokenStorage.getUser();

      expect(storedTokens).toEqual(mockTokens);
      expect(storedUser).toEqual(mockUser);
    });

    test('should validate token expiration', () => {
      tokenStorage.storeTokens(mockTokens);

      expect(tokenStorage.isAccessTokenValid()).toBe(true);
      expect(tokenStorage.isRefreshTokenValid()).toBe(true);
      expect(tokenStorage.shouldRefreshAccessToken()).toBe(false);
    });

    test('should handle authentication status', () => {
      // Initially not authenticated
      expect(authService.isAuthenticated()).toBe(false);

      // Store valid tokens and user
      tokenStorage.storeTokens(mockTokens);
      tokenStorage.storeUser(mockUser);

      // Should be authenticated
      expect(authService.isAuthenticated()).toBe(true);

      // Clear tokens
      tokenStorage.clearTokens();

      // Should not be authenticated
      expect(authService.isAuthenticated()).toBe(false);
    });
  });

  describe('Error Handling Integration', () => {
    test('should handle API errors correctly', () => {
      const mockError = new ApiError(
        'Invalid credentials',
        'INVALID_CREDENTIALS',
        401
      );

      const authError = authService.handleAuthError(mockError);

      expect(authError.code).toBe('INVALID_CREDENTIALS');
      expect(authError.message).toBe('Invalid email or password. Please try again.');
    });

    test('should handle unknown errors', () => {
      const unknownError = new Error('Unknown error');
      const authError = authService.handleAuthError(unknownError);

      expect(authError.code).toBe('UNKNOWN_ERROR');
      expect(authError.message).toBe('An unexpected error occurred');
    });
  });

  describe('Validation Methods', () => {
    test('should validate email format', () => {
      expect(authService.validateEmail('test@example.com')).toBe(true);
      expect(authService.validateEmail('invalid-email')).toBe(false);
      expect(authService.validateEmail('test@')).toBe(false);
      expect(authService.validateEmail('@example.com')).toBe(false);
    });

    test('should validate password strength', () => {
      const strongPassword = 'TestPassword123!';
      const weakPassword = 'weak';

      const strongResult = authService.validatePassword(strongPassword);
      const weakResult = authService.validatePassword(weakPassword);

      expect(strongResult.isValid).toBe(true);
      expect(strongResult.errors).toHaveLength(0);

      expect(weakResult.isValid).toBe(false);
      expect(weakResult.errors.length).toBeGreaterThan(0);
    });
  });

  describe('Role Management', () => {
    beforeEach(() => {
      tokenStorage.storeUser(mockUser);
    });

    test('should check user roles', () => {
      expect(authService.hasRole('CONSUMER')).toBe(true);
      expect(authService.hasRole('LAWYER')).toBe(true);
      expect(authService.hasRole('ADMIN')).toBe(false);
    });

    test('should check role switching capability', () => {
      expect(authService.canSwitchToRole('LAWYER')).toBe(true);
      expect(authService.canSwitchToRole('CONSUMER')).toBe(false); // Current role
      expect(authService.canSwitchToRole('ADMIN')).toBe(false); // Not available
    });

    test('should get available roles', () => {
      const availableRoles = authService.getAvailableRoles();
      expect(availableRoles).toEqual(['CONSUMER', 'LAWYER']);
    });

    test('should get current role', () => {
      expect(authService.getCurrentRole()).toBe('CONSUMER');
    });
  });

  describe('Cross-tab Synchronization', () => {
    test('should setup and cleanup cross-tab sync', () => {
      // Setup
      authService.setupCrossTabSync();
      
      // Should not throw
      expect(() => authService.setupCrossTabSync()).not.toThrow();
      
      // Cleanup
      authService.cleanupCrossTabSync();
      
      // Should not throw
      expect(() => authService.cleanupCrossTabSync()).not.toThrow();
    });
  });

  describe('Data Management', () => {
    test('should get stored user and tokens', () => {
      tokenStorage.storeTokens(mockTokens);
      tokenStorage.storeUser(mockUser);

      expect(authService.getStoredUser()).toEqual(mockUser);
      expect(authService.getStoredTokens()).toEqual(mockTokens);
    });

    test('should clear auth data', () => {
      tokenStorage.storeTokens(mockTokens);
      tokenStorage.storeUser(mockUser);

      authService.clearAuthData();

      expect(authService.getStoredUser()).toBeNull();
      expect(authService.getStoredTokens()).toBeNull();
      expect(authService.isAuthenticated()).toBe(false);
    });

    test('should get auth status', () => {
      tokenStorage.storeTokens(mockTokens);
      tokenStorage.storeUser(mockUser);

      const authStatus = authService.getAuthStatus();

      expect(authStatus.isAuthenticated).toBe(true);
      expect(authStatus.hasValidAccessToken).toBe(true);
      expect(authStatus.hasValidRefreshToken).toBe(true);
      expect(authStatus.user).toEqual(mockUser);
    });
  });
});

/**
 * Test Suite: HTTP Client Integration
 */
describe('HttpClient Integration Tests', () => {
  
  test('should have authentication methods', () => {
    expect(typeof httpClient.isAuthenticated).toBe('function');
    expect(typeof httpClient.getAuthStatus).toBe('function');
    expect(typeof httpClient.setAuthorizationHeader).toBe('function');
    expect(typeof httpClient.removeAuthorizationHeader).toBe('function');
  });

  test('should integrate with token storage', () => {
    tokenStorage.storeTokens(mockTokens);
    tokenStorage.storeUser(mockUser);

    expect(httpClient.isAuthenticated()).toBe(true);
    
    const authStatus = httpClient.getAuthStatus();
    expect(authStatus.isAuthenticated).toBe(true);
  });
});

/**
 * Test Suite: Error Handler Integration
 */
describe('ErrorHandler Integration Tests', () => {
  
  test('should determine logout conditions', () => {
    const logoutError = new ApiError('Token expired', 'TOKEN_EXPIRED', 401);
    const normalError = new ApiError('Validation failed', 'VALIDATION_ERROR', 422);

    expect(ErrorHandler.shouldLogout(logoutError)).toBe(true);
    expect(ErrorHandler.shouldLogout(normalError)).toBe(false);
  });

  test('should determine token refresh conditions', () => {
    const refreshError = new ApiError('Token expired', 'TOKEN_EXPIRED', 401);
    const otherError = new ApiError('Forbidden', 'ACCESS_FORBIDDEN', 403);

    expect(ErrorHandler.shouldRefreshToken(refreshError)).toBe(true);
    expect(ErrorHandler.shouldRefreshToken(otherError)).toBe(false);
  });

  test('should get user-friendly messages', () => {
    const error = new ApiError('Invalid credentials', 'INVALID_CREDENTIALS', 401);
    const message = ErrorHandler.getUserMessage(error);

    expect(message).toBe('Invalid email or password. Please try again.');
  });
});

// Export for potential use in other test files
export {
  mockUser,
  mockTokens,
  mockLoginRequest,
  mockRegisterRequest
};