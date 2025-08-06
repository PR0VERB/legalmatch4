/**
 * Integration Check for Authentication Services
 * Verifies that all services work together correctly
 */

import { authService } from './authService';
import { httpClient } from './httpClient';
import { tokenStorage } from './tokenStorage';
import { ErrorHandler, ApiError } from './apiErrors';
import type { User, TokenPair, UserRole } from '../types/auth';

/**
 * Integration verification results
 */
export interface IntegrationCheckResult {
  success: boolean;
  errors: string[];
  warnings: string[];
  details: {
    servicesInitialized: boolean;
    tokenStorageWorking: boolean;
    errorHandlingWorking: boolean;
    authServiceMethods: boolean;
    httpClientIntegration: boolean;
    crossTabSyncSetup: boolean;
  };
}

/**
 * Mock data for testing
 */
const mockUser: User = {
  id: 'test-user-123',
  email: 'test@example.com',
  firstName: 'Test',
  lastName: 'User',
  roles: ['CONSUMER', 'LAWYER'],
  currentRole: 'CONSUMER',
  isActive: true,
  isVerified: true,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
};

const mockTokens: TokenPair = {
  accessToken: {
    token: 'mock-access-token-12345',
    expiresAt: new Date(Date.now() + 3600000).toISOString(), // 1 hour from now
    type: 'access'
  },
  refreshToken: {
    token: 'mock-refresh-token-67890',
    expiresAt: new Date(Date.now() + 86400000).toISOString(), // 24 hours from now
    type: 'refresh'
  }
};

/**
 * Perform comprehensive integration check
 */
export function performIntegrationCheck(): IntegrationCheckResult {
  const result: IntegrationCheckResult = {
    success: true,
    errors: [],
    warnings: [],
    details: {
      servicesInitialized: false,
      tokenStorageWorking: false,
      errorHandlingWorking: false,
      authServiceMethods: false,
      httpClientIntegration: false,
      crossTabSyncSetup: false
    }
  };

  try {
    // Check 1: Services Initialization
    console.log('🔍 Checking service initialization...');
    if (authService && httpClient && tokenStorage) {
      result.details.servicesInitialized = true;
      console.log('✅ All services initialized successfully');
    } else {
      result.errors.push('One or more services failed to initialize');
      result.success = false;
    }

    // Check 2: Token Storage Integration
    console.log('🔍 Checking token storage integration...');
    try {
      // Clear any existing data
      tokenStorage.clearAll();
      
      // Test storing and retrieving tokens
      tokenStorage.storeTokens(mockTokens);
      tokenStorage.storeUser(mockUser);
      
      const storedTokens = tokenStorage.getTokens();
      const storedUser = tokenStorage.getUser();
      
      if (storedTokens && storedUser) {
        if (storedTokens.accessToken.token === mockTokens.accessToken.token &&
            storedUser.id === mockUser.id) {
          result.details.tokenStorageWorking = true;
          console.log('✅ Token storage working correctly');
        } else {
          result.errors.push('Token storage data mismatch');
          result.success = false;
        }
      } else {
        result.errors.push('Failed to retrieve stored tokens or user');
        result.success = false;
      }
      
      // Test token validation
      const isAccessValid = tokenStorage.isAccessTokenValid();
      const isRefreshValid = tokenStorage.isRefreshTokenValid();
      const shouldRefresh = tokenStorage.shouldRefreshAccessToken();
      
      if (isAccessValid && isRefreshValid && !shouldRefresh) {
        console.log('✅ Token validation working correctly');
      } else {
        result.warnings.push('Token validation may have issues');
      }
      
    } catch (error) {
      result.errors.push(`Token storage error: ${error}`);
      result.success = false;
    }

    // Check 3: Error Handling
    console.log('🔍 Checking error handling...');
    try {
      const testError = new ApiError('Test error', 'TEST_ERROR', 400);
      const userMessage = ErrorHandler.getUserMessage(testError);
      const shouldLogout = ErrorHandler.shouldLogout(testError);
      const shouldRefresh = ErrorHandler.shouldRefreshToken(testError);
      
      if (userMessage && typeof shouldLogout === 'boolean' && typeof shouldRefresh === 'boolean') {
        result.details.errorHandlingWorking = true;
        console.log('✅ Error handling working correctly');
      } else {
        result.errors.push('Error handling methods not working properly');
        result.success = false;
      }
    } catch (error) {
      result.errors.push(`Error handling check failed: ${error}`);
      result.success = false;
    }

    // Check 4: Auth Service Methods
    console.log('🔍 Checking auth service methods...');
    try {
      const requiredMethods = [
        'login', 'register', 'logout', 'refreshTokens', 'switchRole',
        'getCurrentUser', 'checkAuthStatus', 'validateEmail', 'validatePassword',
        'hasRole', 'canSwitchToRole', 'getAvailableRoles', 'getCurrentRole'
      ];
      
      const missingMethods = requiredMethods.filter(method => 
        typeof (authService as any)[method] !== 'function'
      );
      
      if (missingMethods.length === 0) {
        result.details.authServiceMethods = true;
        console.log('✅ All auth service methods available');
      } else {
        result.errors.push(`Missing auth service methods: ${missingMethods.join(', ')}`);
        result.success = false;
      }
      
      // Test validation methods
      const emailValid = authService.validateEmail('test@example.com');
      const emailInvalid = authService.validateEmail('invalid-email');
      const passwordResult = authService.validatePassword('TestPassword123!');
      
      if (emailValid && !emailInvalid && passwordResult.isValid) {
        console.log('✅ Validation methods working correctly');
      } else {
        result.warnings.push('Validation methods may have issues');
      }
      
      // Test role methods with stored user
      const hasConsumerRole = authService.hasRole('CONSUMER');
      const hasLawyerRole = authService.hasRole('LAWYER');
      const hasAdminRole = authService.hasRole('ADMIN');
      const canSwitchToLawyer = authService.canSwitchToRole('LAWYER');
      const availableRoles = authService.getAvailableRoles();
      const currentRole = authService.getCurrentRole();
      
      if (hasConsumerRole && hasLawyerRole && !hasAdminRole && 
          canSwitchToLawyer && availableRoles.length === 2 && 
          currentRole === 'CONSUMER') {
        console.log('✅ Role management methods working correctly');
      } else {
        result.warnings.push('Role management methods may have issues');
      }
      
    } catch (error) {
      result.errors.push(`Auth service methods check failed: ${error}`);
      result.success = false;
    }

    // Check 5: HTTP Client Integration
    console.log('🔍 Checking HTTP client integration...');
    try {
      const isAuthenticated = httpClient.isAuthenticated();
      const authStatus = httpClient.getAuthStatus();
      
      if (typeof isAuthenticated === 'boolean' && authStatus && 
          typeof authStatus.isAuthenticated === 'boolean') {
        result.details.httpClientIntegration = true;
        console.log('✅ HTTP client integration working');
        
        if (isAuthenticated && authStatus.isAuthenticated) {
          console.log('✅ HTTP client recognizes authentication state');
        }
      } else {
        result.errors.push('HTTP client integration methods not working');
        result.success = false;
      }
    } catch (error) {
      result.errors.push(`HTTP client integration check failed: ${error}`);
      result.success = false;
    }

    // Check 6: Cross-tab Synchronization Setup
    console.log('🔍 Checking cross-tab synchronization...');
    try {
      authService.setupCrossTabSync();
      result.details.crossTabSyncSetup = true;
      console.log('✅ Cross-tab synchronization setup successful');
      
      // Cleanup
      authService.cleanupCrossTabSync();
      console.log('✅ Cross-tab synchronization cleanup successful');
    } catch (error) {
      result.warnings.push(`Cross-tab sync setup warning: ${error}`);
    }

    // Final cleanup
    tokenStorage.clearAll();
    
  } catch (error) {
    result.errors.push(`Integration check failed: ${error}`);
    result.success = false;
  }

  return result;
}

/**
 * Print integration check results
 */
export function printIntegrationResults(result: IntegrationCheckResult): void {
  console.log('\n🔍 AUTHENTICATION SERVICES INTEGRATION CHECK RESULTS');
  console.log('='.repeat(60));
  
  if (result.success) {
    console.log('✅ OVERALL STATUS: SUCCESS');
  } else {
    console.log('❌ OVERALL STATUS: FAILED');
  }
  
  console.log('\n📊 DETAILED RESULTS:');
  Object.entries(result.details).forEach(([check, passed]) => {
    const status = passed ? '✅' : '❌';
    const checkName = check.replace(/([A-Z])/g, ' $1').toLowerCase();
    console.log(`${status} ${checkName}`);
  });
  
  if (result.errors.length > 0) {
    console.log('\n❌ ERRORS:');
    result.errors.forEach(error => console.log(`  • ${error}`));
  }
  
  if (result.warnings.length > 0) {
    console.log('\n⚠️  WARNINGS:');
    result.warnings.forEach(warning => console.log(`  • ${warning}`));
  }
  
  console.log('\n📋 INTEGRATION SUMMARY:');
  console.log(`  • Services initialized: ${result.details.servicesInitialized ? 'Yes' : 'No'}`);
  console.log(`  • Token storage working: ${result.details.tokenStorageWorking ? 'Yes' : 'No'}`);
  console.log(`  • Error handling working: ${result.details.errorHandlingWorking ? 'Yes' : 'No'}`);
  console.log(`  • Auth service methods: ${result.details.authServiceMethods ? 'Yes' : 'No'}`);
  console.log(`  • HTTP client integration: ${result.details.httpClientIntegration ? 'Yes' : 'No'}`);
  console.log(`  • Cross-tab sync setup: ${result.details.crossTabSyncSetup ? 'Yes' : 'No'}`);
  
  console.log('\n' + '='.repeat(60));
}

/**
 * Run integration check and print results
 */
export function runIntegrationCheck(): boolean {
  console.log('🚀 Starting Authentication Services Integration Check...\n');
  
  const result = performIntegrationCheck();
  printIntegrationResults(result);
  
  return result.success;
}

// Export for use in development
export default {
  performIntegrationCheck,
  printIntegrationResults,
  runIntegrationCheck
};