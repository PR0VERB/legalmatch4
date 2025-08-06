# Authentication System Documentation

This document provides comprehensive documentation for the frontend authentication system implemented for the LegalMatch application.

## Overview

The authentication system provides:
- JWT token management with automatic refresh
- Multi-role user support with role switching
- Secure token storage using localStorage
- Cross-tab synchronization
- Session timeout handling
- Type-safe authentication utilities
- React hooks for easy integration

## Architecture

### Core Components

1. **Authentication Types** (`src/types/auth.ts`)
   - User interface with roles (CONSUMER, LAWYER, ADMIN, MODERATOR)
   - Authentication state interface
   - Login/register request/response types
   - Token interfaces and validation

2. **Token Storage Service** (`src/services/tokenStorage.ts`)
   - Secure token storage using localStorage
   - Token retrieval and validation
   - Session management and cleanup
   - Cross-tab synchronization

3. **Authentication Context** (`src/contexts/AuthContext.tsx`)
   - React context for authentication state
   - Authentication provider component
   - State management for user, tokens, loading states
   - Automatic token refresh (5 minutes before expiry)

4. **Authentication Hook** (`src/hooks/useAuth.ts`)
   - Custom hook to consume AuthContext
   - Multiple specialized hooks for different use cases
   - Type-safe authentication utilities

## Usage

### 1. Setup AuthProvider

The `AuthProvider` is already integrated into `App.tsx`:

```tsx
import { AuthProvider } from './contexts/AuthContext';

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router>
          {/* Your app routes */}
        </Router>
      </AuthProvider>
    </QueryClientProvider>
  );
}
```

### 2. Using Authentication Hooks

#### Basic Authentication Hook

```tsx
import { useAuth } from '../hooks/useAuth';

function MyComponent() {
  const { 
    user, 
    isAuthenticated, 
    isLoading, 
    login, 
    logout, 
    error 
  } = useAuth();

  if (isLoading) return <div>Loading...</div>;
  if (!isAuthenticated) return <div>Please log in</div>;

  return <div>Welcome, {user?.firstName}!</div>;
}
```

#### User Information Hook

```tsx
import { useUser } from '../hooks/useAuth';

function UserProfile() {
  const { 
    user, 
    fullName, 
    initials, 
    currentRole, 
    isConsumer, 
    isLawyer 
  } = useUser();

  return (
    <div>
      <h1>{fullName}</h1>
      <p>Current Role: {currentRole}</p>
      <p>Avatar: {initials}</p>
    </div>
  );
}
```

#### Role-Based Access Control

```tsx
import { useRoleAccess } from '../hooks/useAuth';

function AdminPanel() {
  const { 
    isAdmin, 
    hasPermission, 
    canManageUsers 
  } = useRoleAccess();

  if (!isAdmin) {
    return <div>Access denied</div>;
  }

  return (
    <div>
      <h1>Admin Panel</h1>
      {canManageUsers && <button>Manage Users</button>}
    </div>
  );
}
```

#### Authentication Guards

```tsx
import { useAuthGuard } from '../hooks/useAuth';

function ProtectedComponent() {
  const { requireAuth, requireRole } = useAuthGuard();

  const authCheck = requireAuth();
  if (!authCheck.allowed) {
    return <div>Authentication required</div>;
  }

  const adminCheck = requireRole('ADMIN');
  if (!adminCheck.allowed) {
    return <div>Admin access required</div>;
  }

  return <div>Protected content</div>;
}
```

#### Role Switching

```tsx
import { useRoleSwitch } from '../hooks/useAuth';

function RoleSwitcher() {
  const { 
    currentRole, 
    availableRoles, 
    canSwitchRoles, 
    switchRole 
  } = useRoleSwitch();

  if (!canSwitchRoles) {
    return <div>Current Role: {currentRole}</div>;
  }

  return (
    <div>
      <p>Current Role: {currentRole}</p>
      <select onChange={(e) => switchRole(e.target.value as UserRole)}>
        <option value="">Switch Role</option>
        {availableRoles.map(role => (
          <option key={role} value={role}>{role}</option>
        ))}
      </select>
    </div>
  );
}
```

### 3. Authentication Methods

#### Login

```tsx
import { useAuth } from '../hooks/useAuth';

function LoginForm() {
  const { login, isLoading, error } = useAuth();

  const handleLogin = async (credentials) => {
    try {
      await login({
        email: credentials.email,
        password: credentials.password,
        rememberMe: true
      });
      // Redirect or update UI
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  return (
    <form onSubmit={handleLogin}>
      {/* Login form fields */}
      {error && <div className="error">{error}</div>}
      <button type="submit" disabled={isLoading}>
        {isLoading ? 'Logging in...' : 'Login'}
      </button>
    </form>
  );
}
```

#### Register

```tsx
import { useAuth } from '../hooks/useAuth';

function RegisterForm() {
  const { register, isLoading, error } = useAuth();

  const handleRegister = async (userData) => {
    try {
      await register({
        email: userData.email,
        password: userData.password,
        firstName: userData.firstName,
        lastName: userData.lastName,
        role: 'CONSUMER', // or 'LAWYER'
        acceptTerms: true
      });
      // Redirect or update UI
    } catch (error) {
      console.error('Registration failed:', error);
    }
  };

  return (
    <form onSubmit={handleRegister}>
      {/* Registration form fields */}
    </form>
  );
}
```

#### Logout

```tsx
import { useAuth } from '../hooks/useAuth';

function LogoutButton() {
  const { logout, isLoading } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
      // Redirect to home page
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <button onClick={handleLogout} disabled={isLoading}>
      {isLoading ? 'Logging out...' : 'Logout'}
    </button>
  );
}
```

## API Integration

The authentication system integrates with the following backend endpoints:

- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/register` - User registration
- `POST /api/v1/auth/refresh` - Token refresh
- `GET /api/v1/auth/me` - Get current user
- `POST /api/v1/auth/switch-role` - Switch user role
- `POST /api/v1/auth/logout` - User logout

### Environment Configuration

Set the API base URL in your environment variables:

```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

## Security Features

### Token Management
- JWT tokens stored securely in localStorage
- Automatic token refresh 5 minutes before expiry
- Token validation and cleanup on errors
- Cross-tab synchronization for logout events

### Session Management
- Session timeout after 24 hours of inactivity
- Activity tracking for user interactions
- Automatic logout on session timeout

### Role-Based Access Control
- Multi-role support (CONSUMER, LAWYER, ADMIN, MODERATOR)
- Role switching for users with multiple roles
- Permission-based access control
- Type-safe role checking utilities

## Error Handling

The authentication system provides comprehensive error handling:

```tsx
import { useAuth } from '../hooks/useAuth';

function MyComponent() {
  const { error, clearError } = useAuth();

  useEffect(() => {
    if (error) {
      // Handle authentication errors
      console.error('Auth error:', error);
      
      // Clear error after handling
      clearError();
    }
  }, [error, clearError]);

  return (
    <div>
      {error && (
        <div className="error-banner">
          {error}
          <button onClick={clearError}>Dismiss</button>
        </div>
      )}
    </div>
  );
}
```

## Testing

To test the authentication system:

1. **Unit Tests**: Test individual hooks and utilities
2. **Integration Tests**: Test authentication flow with mock API
3. **E2E Tests**: Test complete authentication scenarios

Example test:

```tsx
import { renderHook } from '@testing-library/react';
import { useAuth } from '../hooks/useAuth';
import { AuthProvider } from '../contexts/AuthContext';

test('should handle login', async () => {
  const wrapper = ({ children }) => (
    <AuthProvider>{children}</AuthProvider>
  );

  const { result } = renderHook(() => useAuth(), { wrapper });

  // Test login functionality
  await act(async () => {
    await result.current.login({
      email: 'test@example.com',
      password: 'password'
    });
  });

  expect(result.current.isAuthenticated).toBe(true);
});
```

## Best Practices

1. **Always use the provided hooks** instead of accessing context directly
2. **Handle loading states** to provide good user experience
3. **Implement proper error handling** for authentication failures
4. **Use role guards** to protect sensitive components
5. **Clear errors** after handling them to prevent stale error states
6. **Test authentication flows** thoroughly
7. **Use TypeScript** for type safety

## Troubleshooting

### Common Issues

1. **"useAuth must be used within an AuthProvider"**
   - Ensure AuthProvider wraps your component tree

2. **Tokens not persisting**
   - Check localStorage permissions
   - Verify token storage service is working

3. **Automatic refresh not working**
   - Check token expiry times
   - Verify refresh token is valid

4. **Cross-tab logout not working**
   - Ensure storage event listeners are set up
   - Check browser localStorage support

### Debug Mode

Enable debug logging by setting:

```env
VITE_DEBUG_AUTH=true
```

This will log authentication events to the console for debugging.