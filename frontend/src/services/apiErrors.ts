/**
 * API Error Handling Service
 * Provides custom error classes and utilities for handling API errors
 */

import type { AxiosError } from 'axios';

// Base API Error interface
export interface ApiErrorResponse {
  error: {
    code: string;
    message: string;
    details?: Record<string, any>;
    field?: string;
  };
  status: number;
  timestamp: string;
}

// Custom error classes
export class ApiError extends Error {
  public readonly code: string;
  public readonly status: number;
  public readonly details?: Record<string, any>;
  public readonly field?: string;
  public readonly timestamp: string;

  constructor(
    message: string,
    code: string,
    status: number,
    details?: Record<string, any>,
    field?: string,
    timestamp?: string
  ) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
    this.details = details;
    this.field = field;
    this.timestamp = timestamp || new Date().toISOString();
  }

  /**
   * Create ApiError from Axios error response
   */
  static fromAxiosError(error: AxiosError<ApiErrorResponse>): ApiError {
    if (error.response?.data?.error) {
      const { code, message, details, field } = error.response.data.error;
      return new ApiError(
        message,
        code,
        error.response.status,
        details,
        field,
        error.response.data.timestamp
      );
    }

    // Fallback for non-API errors
    return new ApiError(
      error.message || 'An unexpected error occurred',
      'UNKNOWN_ERROR',
      error.response?.status || 500,
      { originalError: error.message }
    );
  }

  /**
   * Check if error is a specific type
   */
  is(code: string): boolean {
    return this.code === code;
  }

  /**
   * Get user-friendly error message
   */
  getUserMessage(): string {
    return ERROR_MESSAGES[this.code] || this.message || 'An unexpected error occurred';
  }
}

// Authentication-specific errors
export class AuthenticationError extends ApiError {
  constructor(message: string, code: string, details?: Record<string, any>) {
    super(message, code, 401, details);
    this.name = 'AuthenticationError';
  }
}

export class AuthorizationError extends ApiError {
  constructor(message: string, code: string, details?: Record<string, any>) {
    super(message, code, 403, details);
    this.name = 'AuthorizationError';
  }
}

export class ValidationError extends ApiError {
  constructor(message: string, code: string, field?: string, details?: Record<string, any>) {
    super(message, code, 422, details, field);
    this.name = 'ValidationError';
  }
}

export class NetworkError extends ApiError {
  constructor(message: string = 'Network connection failed') {
    super(message, 'NETWORK_ERROR', 0);
    this.name = 'NetworkError';
  }
}

export class TimeoutError extends ApiError {
  constructor(message: string = 'Request timed out') {
    super(message, 'TIMEOUT_ERROR', 408);
    this.name = 'TimeoutError';
  }
}

// Error code mappings to user-friendly messages
export const ERROR_MESSAGES: Record<string, string> = {
  // Authentication errors
  INVALID_CREDENTIALS: 'Invalid email or password. Please try again.',
  TOKEN_EXPIRED: 'Your session has expired. Please log in again.',
  TOKEN_INVALID: 'Invalid authentication token. Please log in again.',
  REFRESH_TOKEN_EXPIRED: 'Your session has expired. Please log in again.',
  REFRESH_TOKEN_INVALID: 'Invalid session token. Please log in again.',
  USER_NOT_FOUND: 'User account not found.',
  USER_INACTIVE: 'Your account has been deactivated. Please contact support.',
  USER_NOT_VERIFIED: 'Please verify your email address before logging in.',
  ACCOUNT_LOCKED: 'Your account has been temporarily locked. Please try again later.',
  
  // Authorization errors
  INSUFFICIENT_PERMISSIONS: 'You do not have permission to perform this action.',
  ROLE_SWITCH_FORBIDDEN: 'You cannot switch to this role.',
  ROLE_NOT_AVAILABLE: 'The requested role is not available for your account.',
  
  // Registration errors
  EMAIL_ALREADY_EXISTS: 'An account with this email address already exists.',
  WEAK_PASSWORD: 'Password must be at least 8 characters long and contain uppercase, lowercase, and numbers.',
  INVALID_EMAIL: 'Please enter a valid email address.',
  TERMS_NOT_ACCEPTED: 'You must accept the terms and conditions to register.',
  
  // Validation errors
  VALIDATION_ERROR: 'Please check your input and try again.',
  REQUIRED_FIELD: 'This field is required.',
  INVALID_FORMAT: 'Invalid format. Please check your input.',
  
  // Network errors
  NETWORK_ERROR: 'Unable to connect to the server. Please check your internet connection.',
  TIMEOUT_ERROR: 'Request timed out. Please try again.',
  SERVER_ERROR: 'Server error occurred. Please try again later.',
  
  // Generic errors
  UNKNOWN_ERROR: 'An unexpected error occurred. Please try again.',
  RATE_LIMITED: 'Too many requests. Please wait a moment before trying again.',
  MAINTENANCE_MODE: 'The service is temporarily unavailable for maintenance.',
};

// Error type guards
export const isApiError = (error: any): error is ApiError => {
  return error instanceof ApiError;
};

export const isAuthenticationError = (error: any): error is AuthenticationError => {
  return error instanceof AuthenticationError || 
         (isApiError(error) && error.status === 401);
};

export const isAuthorizationError = (error: any): error is AuthorizationError => {
  return error instanceof AuthorizationError || 
         (isApiError(error) && error.status === 403);
};

export const isValidationError = (error: any): error is ValidationError => {
  return error instanceof ValidationError || 
         (isApiError(error) && error.status === 422);
};

export const isNetworkError = (error: any): error is NetworkError => {
  return error instanceof NetworkError || 
         (isApiError(error) && error.code === 'NETWORK_ERROR');
};

// Error handling utilities
export class ErrorHandler {
  /**
   * Process Axios error and return appropriate ApiError
   */
  static handleAxiosError(error: AxiosError): ApiError {
    // Network errors
    if (!error.response) {
      if (error.code === 'ECONNABORTED') {
        return new TimeoutError();
      }
      return new NetworkError();
    }

    // Server returned an error response
    const status = error.response.status;
    
    // Try to extract API error from response
    if (error.response.data && typeof error.response.data === 'object') {
      return ApiError.fromAxiosError(error as AxiosError<ApiErrorResponse>);
    }

    // Fallback based on status code
    switch (status) {
      case 401:
        return new AuthenticationError(
          'Authentication required',
          'AUTHENTICATION_REQUIRED'
        );
      case 403:
        return new AuthorizationError(
          'Access forbidden',
          'ACCESS_FORBIDDEN'
        );
      case 422:
        return new ValidationError(
          'Validation failed',
          'VALIDATION_ERROR'
        );
      case 429:
        return new ApiError(
          'Too many requests',
          'RATE_LIMITED',
          429
        );
      case 500:
        return new ApiError(
          'Internal server error',
          'SERVER_ERROR',
          500
        );
      case 503:
        return new ApiError(
          'Service unavailable',
          'MAINTENANCE_MODE',
          503
        );
      default:
        return new ApiError(
          error.message || 'Unknown error',
          'UNKNOWN_ERROR',
          status
        );
    }
  }

  /**
   * Get user-friendly error message
   */
  static getUserMessage(error: any): string {
    if (isApiError(error)) {
      return error.getUserMessage();
    }
    
    if (error instanceof Error) {
      return error.message;
    }
    
    return 'An unexpected error occurred';
  }

  /**
   * Check if error should trigger logout
   */
  static shouldLogout(error: any): boolean {
    if (!isApiError(error)) return false;
    
    return [
      'TOKEN_EXPIRED',
      'TOKEN_INVALID',
      'REFRESH_TOKEN_EXPIRED',
      'REFRESH_TOKEN_INVALID',
      'USER_INACTIVE',
      'ACCOUNT_LOCKED'
    ].includes(error.code);
  }

  /**
   * Check if error should trigger token refresh
   */
  static shouldRefreshToken(error: any): boolean {
    if (!isApiError(error)) return false;
    
    return error.status === 401 && [
      'TOKEN_EXPIRED',
      'TOKEN_INVALID'
    ].includes(error.code);
  }

  /**
   * Log error for debugging
   */
  static logError(error: any, context?: string): void {
    const prefix = context ? `[${context}]` : '[API Error]';
    
    if (isApiError(error)) {
      console.error(`${prefix} ${error.code}: ${error.message}`, {
        status: error.status,
        details: error.details,
        field: error.field,
        timestamp: error.timestamp
      });
    } else {
      console.error(`${prefix} Unexpected error:`, error);
    }
  }
}

// Export default error handler
export default ErrorHandler;