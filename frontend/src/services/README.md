# Authentication API Service Layer

This directory contains the complete frontend API service layer for authentication, providing a robust and secure interface between the frontend application and the backend authentication system.

## 📁 File Structure

```
src/services/
├── authService.ts           # Main authentication API service
├── httpClient.ts           # HTTP client with interceptors
├── apiErrors.ts            # Error handling and custom error classes
├── tokenStorage.ts         # Token storage service (existing)
├── integrationCheck.ts     # Integration verification utilities
├── endpointVerification.ts # Endpoint implementation verification
└── README.md              # This documentation
```

## 🔧 Core Services

### 1. Authentication Service (`authService.ts`)

The main authentication service that handles all authentication-related API operations.

#### Key Features:
- **User Authentication**: Login, register, logout
- **Token Management**: Automatic token refresh and validation
- **Role Management**: Role switching for multi-role users
- **Profile Management**: User profile updates
- **Validation**: Email and password validation
- **Cross-tab Synchronization**: Sync authentication state across browser tabs

#### Usage Example:
```typescript
import { authService } from './services/authService';

// Login
const loginResponse = await authService.login({
  email: 'user@example.com',
  password: 'password123',
  rememberMe: true
});

// Register
const registerResponse = await authService.register({
  email: 'newuser@example.com',
  password: 'SecurePass123!',
  firstName: 'John',
  lastName: 'Doe',
  role: 'CONSUMER',
  acceptTerms: true
});

// Switch role (for multi-role users)
const switchResponse = await authService.switchRole('LAWYER');

// Check authentication status
const isAuthenticated = await authService.checkAuthStatus();
```

### 2. HTTP Client (`httpClient.ts`)

A configured Axios instance with authentication interceptors and automatic token management.

#### Key Features:
- **Automatic Token Injection**: Adds Bearer tokens to requests
- **Token Refresh**: Automatically refreshes expired tokens
- **Error Handling**: Comprehensive error handling with retry logic
- **Request/Response Interceptors**: Handles authentication flow
- **File Upload Support**: Specialized methods for file uploads

#### Usage Example:
```typescript
import { httpClient } from './services/httpClient';

// Make authenticated requests
const userData = await httpClient.get('/auth/me');
const updatedProfile = await httpClient.put('/auth/profile', updates);

// Upload files with progress tracking
const uploadResult = await httpClient.uploadFile(
  '/files/upload',
  file,
  (progress) => console.log(`Upload: ${progress}%`)
);
```

### 3. API Error Handling (`apiErrors.ts`)

Comprehensive error handling system with custom error classes and user-friendly messages.

#### Key Features:
- **Custom Error Classes**: Specific error types for different scenarios
- **User-friendly Messages**: Mapped error codes to readable messages
- **Error Type Guards**: Utilities to identify error types
- **Automatic Error Processing**: Converts Axios errors to API errors

#### Usage Example:
```typescript
import { ErrorHandler, isAuthenticationError } from './services/apiErrors';

try {
  await authService.login(credentials);
} catch (error) {
  if (isAuthenticationError(error)) {
    console.log('Authentication failed:', error.getUserMessage());
  }
  
  if (ErrorHandler.shouldLogout(error)) {
    // Handle logout scenario
  }
}
```

## 🔗 Integration with Existing Services

### Token Storage Integration

The authentication services seamlessly integrate with the existing [`tokenStorage.ts`](./tokenStorage.ts) service:

- **Automatic Storage**: Tokens and user data are automatically stored after successful authentication
- **Validation**: Token expiration and validity checks
- **Cross-tab Sync**: Storage events for cross-tab synchronization
- **Secure Storage**: Uses localStorage with proper validation

### Authentication Context Integration

The services are designed to work with the authentication context:

```typescript
// In your AuthContext
import { authService } from '../services/authService';

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Use authService methods directly
  const login = authService.login;
  const register = authService.register;
  const logout = authService.logout;
  // ... other methods
};
```

## 🛡️ Security Features

### 1. Automatic Token Refresh
- Tokens are automatically refreshed before expiration
- Failed refresh attempts trigger logout
- Prevents multiple simultaneous refresh requests

### 2. Request Interceptors
- Automatic Bearer token injection
- Request validation and sanitization
- Activity tracking for session management

### 3. Response Interceptors
- Error handling and transformation
- Automatic logout on authentication failures
- Retry logic for network errors

### 4. Cross-tab Synchronization
- Logout events are synchronized across browser tabs
- Token updates are shared between tabs
- Prevents authentication state inconsistencies

## 📡 API Endpoints

The service layer implements the following authentication endpoints:

| Endpoint | Method | Purpose | Service Method |
|----------|--------|---------|----------------|
| `/auth/login` | POST | User login | `authService.login()` |
| `/auth/register` | POST | User registration | `authService.register()` |
| `/auth/refresh` | POST | Token refresh | `authService.refreshTokens()` |
| `/auth/me` | GET | Get current user | `authService.getCurrentUser()` |
| `/auth/switch-role` | POST | Switch user role | `authService.switchRole()` |
| `/auth/logout` | POST | User logout | `authService.logout()` |
| `/auth/profile` | PUT | Update profile | `authService.updateProfile()` |

## 🧪 Testing and Verification

### Integration Check

Run the integration check to verify all services work together:

```typescript
import { runIntegrationCheck } from './services/integrationCheck';

// Run comprehensive integration check
const success = runIntegrationCheck();
console.log('Integration check passed:', success);
```

### Endpoint Verification

Verify that all required endpoints are implemented:

```typescript
import { runEndpointVerification } from './services/endpointVerification';

// Verify endpoint implementations
const allImplemented = runEndpointVerification();
console.log('All endpoints implemented:', allImplemented);
```

## 🔧 Configuration

### Environment Variables

The services use the following environment variables:

```env
VITE_API_URL=http://localhost:8000/api/v1  # Backend API base URL
```

### Authentication Configuration

Configuration is defined in [`../types/auth.ts`](../types/auth.ts):

```typescript
export const AUTH_CONFIG = {
  TOKEN_REFRESH_THRESHOLD: 5 * 60 * 1000, // 5 minutes
  SESSION_TIMEOUT: 24 * 60 * 60 * 1000,   // 24 hours
  ACTIVITY_CHECK_INTERVAL: 60 * 1000,     // 1 minute
  MAX_RETRY_ATTEMPTS: 3,
} as const;
```

## 🚀 Usage in Components

### Login Form Example

```typescript
import React, { useState } from 'react';
import { authService } from '../services/authService';
import { isApiError } from '../services/apiErrors';

const LoginForm: React.FC = () => {
  const [credentials, setCredentials] = useState({ email: '', password: '' });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await authService.login(credentials);
      // Redirect or update UI
    } catch (err) {
      if (isApiError(err)) {
        setError(err.getUserMessage());
      } else {
        setError('An unexpected error occurred');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Form fields */}
      {error && <div className="error">{error}</div>}
      <button type="submit" disabled={loading}>
        {loading ? 'Logging in...' : 'Login'}
      </button>
    </form>
  );
};
```

### Role Switching Example

```typescript
import React from 'react';
import { authService } from '../services/authService';
import type { UserRole } from '../types/auth';

const RoleSwitcher: React.FC = () => {
  const availableRoles = authService.getAvailableRoles();
  const currentRole = authService.getCurrentRole();

  const handleRoleSwitch = async (targetRole: UserRole) => {
    try {
      await authService.switchRole(targetRole);
      // Update UI or redirect
    } catch (error) {
      console.error('Role switch failed:', error);
    }
  };

  return (
    <div>
      <p>Current Role: {currentRole}</p>
      {availableRoles.map(role => (
        <button
          key={role}
          onClick={() => handleRoleSwitch(role)}
          disabled={role === currentRole}
        >
          Switch to {role}
        </button>
      ))}
    </div>
  );
};
```

## 🔄 Error Handling Patterns

### Standard Error Handling

```typescript
import { authService } from '../services/authService';
import { ErrorHandler, isAuthenticationError, isValidationError } from '../services/apiErrors';

try {
  await authService.login(credentials);
} catch (error) {
  // Get user-friendly message
  const message = ErrorHandler.getUserMessage(error);
  
  // Handle specific error types
  if (isAuthenticationError(error)) {
    // Handle authentication errors
    showLoginError(message);
  } else if (isValidationError(error)) {
    // Handle validation errors
    showValidationError(error.field, message);
  } else {
    // Handle other errors
    showGenericError(message);
  }
  
  // Log error for debugging
  ErrorHandler.logError(error, 'LoginComponent');
}
```

### Automatic Logout Handling

```typescript
// Listen for logout events
window.addEventListener('auth:logout', (event: any) => {
  const reason = event.detail?.reason;
  
  switch (reason) {
    case 'token_refresh_failed':
      showMessage('Session expired. Please log in again.');
      break;
    case 'cross_tab_logout':
      showMessage('You have been logged out from another tab.');
      break;
    case 'authentication_error':
      showMessage('Authentication error. Please log in again.');
      break;
    default:
      showMessage('You have been logged out.');
  }
  
  // Redirect to login page
  navigate('/login');
});
```

## 📚 Type Definitions

All types are defined in [`../types/auth.ts`](../types/auth.ts) and include:

- `User`, `UserRole` - User and role definitions
- `LoginRequest`, `LoginResponse` - Login operation types
- `RegisterRequest`, `RegisterResponse` - Registration operation types
- `TokenPair`, `AccessToken`, `RefreshToken` - Token types
- `AuthState`, `AuthContextValue` - Authentication state types

## 🛠️ Development Tools

### Debug Mode

Enable debug logging by setting:

```typescript
// In development
if (import.meta.env.DEV) {
  // Enable detailed error logging
  console.log('Auth services initialized in debug mode');
}
```

### Integration Testing

Use the provided integration check tools:

```typescript
// Check service integration
import { runIntegrationCheck } from './services/integrationCheck';
runIntegrationCheck();

// Verify endpoint implementations
import { runEndpointVerification } from './services/endpointVerification';
runEndpointVerification();
```

## 🔮 Future Enhancements

Potential improvements and extensions:

1. **Biometric Authentication**: Add support for WebAuthn/FIDO2
2. **Social Login**: Integrate OAuth providers (Google, GitHub, etc.)
3. **Multi-factor Authentication**: Add TOTP/SMS verification
4. **Session Management**: Advanced session handling and device management
5. **Offline Support**: Cache authentication state for offline use
6. **Analytics**: Track authentication events and user behavior

## 📞 Support

For issues or questions regarding the authentication service layer:

1. Check the integration verification tools
2. Review error logs and console output
3. Verify backend API endpoint compatibility
4. Ensure proper environment configuration

---

**Note**: This authentication service layer is designed to work seamlessly with the existing LegalMatch application architecture and can be easily extended for additional authentication features.