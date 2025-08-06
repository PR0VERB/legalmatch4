/**
 * Authentication Endpoints Verification
 * Verifies that all required authentication endpoints are properly implemented
 */

import { authService } from './authService';
import { httpClient } from './httpClient';
import type {
  LoginRequest,
  RegisterRequest,
  SwitchRoleRequest,
  RefreshTokenRequest,
  UserRole
} from '../types/auth';

/**
 * Authentication endpoints that should be implemented
 */
export const REQUIRED_AUTH_ENDPOINTS = {
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  REFRESH: '/auth/refresh',
  ME: '/auth/me',
  SWITCH_ROLE: '/auth/switch-role',
  LOGOUT: '/auth/logout',
  PROFILE: '/auth/profile'
} as const;

/**
 * Endpoint verification result
 */
export interface EndpointVerificationResult {
  endpoint: string;
  method: string;
  implemented: boolean;
  serviceMethod: string;
  description: string;
  requestType?: string;
  responseType?: string;
  errors: string[];
}

/**
 * Complete verification results
 */
export interface VerificationSummary {
  totalEndpoints: number;
  implementedEndpoints: number;
  missingEndpoints: number;
  success: boolean;
  results: EndpointVerificationResult[];
  errors: string[];
  warnings: string[];
}

/**
 * Verify individual endpoint implementation
 */
function verifyEndpoint(
  endpoint: string,
  method: string,
  serviceMethod: string,
  description: string,
  requestType?: string,
  responseType?: string
): EndpointVerificationResult {
  const result: EndpointVerificationResult = {
    endpoint,
    method,
    implemented: false,
    serviceMethod,
    description,
    requestType,
    responseType,
    errors: []
  };

  try {
    // Check if the service method exists
    const methodExists = typeof (authService as any)[serviceMethod] === 'function';
    
    if (methodExists) {
      result.implemented = true;
    } else {
      result.errors.push(`Service method '${serviceMethod}' not found`);
    }
  } catch (error) {
    result.errors.push(`Error checking method '${serviceMethod}': ${error}`);
  }

  return result;
}

/**
 * Perform comprehensive endpoint verification
 */
export function verifyAuthenticationEndpoints(): VerificationSummary {
  const results: EndpointVerificationResult[] = [];
  const errors: string[] = [];
  const warnings: string[] = [];

  console.log('🔍 Verifying Authentication Endpoints Implementation...\n');

  // Define all required endpoints with their details
  const endpointDefinitions = [
    {
      endpoint: REQUIRED_AUTH_ENDPOINTS.LOGIN,
      method: 'POST',
      serviceMethod: 'login',
      description: 'User login with email and password',
      requestType: 'LoginRequest',
      responseType: 'LoginResponse'
    },
    {
      endpoint: REQUIRED_AUTH_ENDPOINTS.REGISTER,
      method: 'POST',
      serviceMethod: 'register',
      description: 'User registration',
      requestType: 'RegisterRequest',
      responseType: 'RegisterResponse'
    },
    {
      endpoint: REQUIRED_AUTH_ENDPOINTS.REFRESH,
      method: 'POST',
      serviceMethod: 'refreshTokens',
      description: 'Refresh access token using refresh token',
      requestType: 'RefreshTokenRequest',
      responseType: 'RefreshTokenResponse'
    },
    {
      endpoint: REQUIRED_AUTH_ENDPOINTS.ME,
      method: 'GET',
      serviceMethod: 'getCurrentUser',
      description: 'Get current user profile',
      responseType: 'UserProfileResponse'
    },
    {
      endpoint: REQUIRED_AUTH_ENDPOINTS.SWITCH_ROLE,
      method: 'POST',
      serviceMethod: 'switchRole',
      description: 'Switch user role',
      requestType: 'SwitchRoleRequest',
      responseType: 'SwitchRoleResponse'
    },
    {
      endpoint: REQUIRED_AUTH_ENDPOINTS.LOGOUT,
      method: 'POST',
      serviceMethod: 'logout',
      description: 'User logout',
      responseType: 'void'
    },
    {
      endpoint: REQUIRED_AUTH_ENDPOINTS.PROFILE,
      method: 'PUT',
      serviceMethod: 'updateProfile',
      description: 'Update user profile',
      requestType: 'Partial<User>',
      responseType: 'User'
    }
  ];

  // Verify each endpoint
  endpointDefinitions.forEach(def => {
    console.log(`🔍 Checking ${def.method} ${def.endpoint}...`);
    
    const result = verifyEndpoint(
      def.endpoint,
      def.method,
      def.serviceMethod,
      def.description,
      def.requestType,
      def.responseType
    );
    
    results.push(result);
    
    if (result.implemented) {
      console.log(`✅ ${def.serviceMethod} method implemented`);
    } else {
      console.log(`❌ ${def.serviceMethod} method missing`);
      errors.push(`Missing implementation for ${def.endpoint}`);
    }
  });

  // Check additional utility methods
  console.log('\n🔍 Checking utility methods...');
  
  const utilityMethods = [
    'validateEmail',
    'validatePassword',
    'hasRole',
    'canSwitchToRole',
    'getAvailableRoles',
    'getCurrentRole',
    'isAuthenticated',
    'getAuthStatus',
    'clearAuthData',
    'handleAuthError',
    'setupCrossTabSync',
    'cleanupCrossTabSync'
  ];

  utilityMethods.forEach(method => {
    const exists = typeof (authService as any)[method] === 'function';
    if (exists) {
      console.log(`✅ Utility method '${method}' implemented`);
    } else {
      console.log(`❌ Utility method '${method}' missing`);
      warnings.push(`Missing utility method: ${method}`);
    }
  });

  // Check HTTP client integration
  console.log('\n🔍 Checking HTTP client integration...');
  
  const httpClientMethods = [
    'isAuthenticated',
    'getAuthStatus',
    'setAuthorizationHeader',
    'removeAuthorizationHeader'
  ];

  httpClientMethods.forEach(method => {
    const exists = typeof (httpClient as any)[method] === 'function';
    if (exists) {
      console.log(`✅ HTTP client method '${method}' implemented`);
    } else {
      console.log(`❌ HTTP client method '${method}' missing`);
      warnings.push(`Missing HTTP client method: ${method}`);
    }
  });

  // Calculate summary
  const implementedEndpoints = results.filter(r => r.implemented).length;
  const totalEndpoints = results.length;
  const missingEndpoints = totalEndpoints - implementedEndpoints;
  const success = missingEndpoints === 0 && errors.length === 0;

  const summary: VerificationSummary = {
    totalEndpoints,
    implementedEndpoints,
    missingEndpoints,
    success,
    results,
    errors,
    warnings
  };

  return summary;
}

/**
 * Print verification results
 */
export function printVerificationResults(summary: VerificationSummary): void {
  console.log('\n🔍 AUTHENTICATION ENDPOINTS VERIFICATION RESULTS');
  console.log('='.repeat(60));
  
  if (summary.success) {
    console.log('✅ OVERALL STATUS: ALL ENDPOINTS IMPLEMENTED');
  } else {
    console.log('❌ OVERALL STATUS: MISSING IMPLEMENTATIONS');
  }
  
  console.log(`\n📊 SUMMARY:`);
  console.log(`  • Total endpoints: ${summary.totalEndpoints}`);
  console.log(`  • Implemented: ${summary.implementedEndpoints}`);
  console.log(`  • Missing: ${summary.missingEndpoints}`);
  console.log(`  • Success rate: ${Math.round((summary.implementedEndpoints / summary.totalEndpoints) * 100)}%`);
  
  console.log('\n📋 DETAILED RESULTS:');
  summary.results.forEach(result => {
    const status = result.implemented ? '✅' : '❌';
    console.log(`${status} ${result.method} ${result.endpoint}`);
    console.log(`    Service Method: ${result.serviceMethod}`);
    console.log(`    Description: ${result.description}`);
    if (result.requestType) {
      console.log(`    Request Type: ${result.requestType}`);
    }
    if (result.responseType) {
      console.log(`    Response Type: ${result.responseType}`);
    }
    if (result.errors.length > 0) {
      console.log(`    Errors: ${result.errors.join(', ')}`);
    }
    console.log('');
  });
  
  if (summary.errors.length > 0) {
    console.log('❌ ERRORS:');
    summary.errors.forEach(error => console.log(`  • ${error}`));
    console.log('');
  }
  
  if (summary.warnings.length > 0) {
    console.log('⚠️  WARNINGS:');
    summary.warnings.forEach(warning => console.log(`  • ${warning}`));
    console.log('');
  }
  
  console.log('🎯 ENDPOINT MAPPING:');
  console.log('  Authentication endpoints should map to these backend routes:');
  Object.entries(REQUIRED_AUTH_ENDPOINTS).forEach(([key, endpoint]) => {
    console.log(`  • ${key}: ${endpoint}`);
  });
  
  console.log('\n' + '='.repeat(60));
}

/**
 * Run endpoint verification and print results
 */
export function runEndpointVerification(): boolean {
  console.log('🚀 Starting Authentication Endpoints Verification...\n');
  
  const summary = verifyAuthenticationEndpoints();
  printVerificationResults(summary);
  
  return summary.success;
}

/**
 * Get endpoint implementation status
 */
export function getEndpointStatus(): Record<string, boolean> {
  const summary = verifyAuthenticationEndpoints();
  const status: Record<string, boolean> = {};
  
  summary.results.forEach(result => {
    status[result.endpoint] = result.implemented;
  });
  
  return status;
}

/**
 * Check if specific endpoint is implemented
 */
export function isEndpointImplemented(endpoint: string): boolean {
  const status = getEndpointStatus();
  return status[endpoint] || false;
}

/**
 * Get missing endpoints
 */
export function getMissingEndpoints(): string[] {
  const summary = verifyAuthenticationEndpoints();
  return summary.results
    .filter(result => !result.implemented)
    .map(result => result.endpoint);
}

/**
 * Validate authentication flow
 */
export function validateAuthenticationFlow(): {
  isValid: boolean;
  missingSteps: string[];
  recommendations: string[];
} {
  const summary = verifyAuthenticationEndpoints();
  const missingSteps: string[] = [];
  const recommendations: string[] = [];
  
  // Check critical authentication flow steps
  const criticalEndpoints = [
    REQUIRED_AUTH_ENDPOINTS.LOGIN,
    REQUIRED_AUTH_ENDPOINTS.REFRESH,
    REQUIRED_AUTH_ENDPOINTS.ME,
    REQUIRED_AUTH_ENDPOINTS.LOGOUT
  ];
  
  criticalEndpoints.forEach(endpoint => {
    if (!isEndpointImplemented(endpoint)) {
      missingSteps.push(endpoint);
    }
  });
  
  // Generate recommendations
  if (missingSteps.length > 0) {
    recommendations.push('Implement missing critical authentication endpoints');
  }
  
  if (!isEndpointImplemented(REQUIRED_AUTH_ENDPOINTS.REGISTER)) {
    recommendations.push('Consider implementing user registration endpoint');
  }
  
  if (!isEndpointImplemented(REQUIRED_AUTH_ENDPOINTS.SWITCH_ROLE)) {
    recommendations.push('Consider implementing role switching for multi-role users');
  }
  
  if (summary.warnings.length > 0) {
    recommendations.push('Review and implement missing utility methods');
  }
  
  return {
    isValid: missingSteps.length === 0,
    missingSteps,
    recommendations
  };
}

// Export for use in development
export default {
  verifyAuthenticationEndpoints,
  printVerificationResults,
  runEndpointVerification,
  getEndpointStatus,
  isEndpointImplemented,
  getMissingEndpoints,
  validateAuthenticationFlow,
  REQUIRED_AUTH_ENDPOINTS
};