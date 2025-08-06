# Authentication Components Integration Guide

This guide provides step-by-step instructions for integrating the authentication components into your React application.

## Quick Start

### 1. Install Dependencies

Ensure you have the required dependencies:

```bash
npm install react react-dom react-router-dom clsx tailwind-merge
npm install -D @types/react @types/react-dom
```

### 2. Import Components

```tsx
// Import individual components
import { LoginForm, RegisterForm, RoleSwitcher } from './components/auth';

// Import pages
import { LoginPage, RegisterPage } from './pages/auth';

// Import utilities
import { FormInput, ErrorDisplay, LoadingIndicator } from './components/auth/utils';
```

### 3. Setup Routes

```tsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { LoginPage, RegisterPage } from './pages/auth';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/auth/login" element={<LoginPage />} />
        <Route path="/auth/register" element={<RegisterPage />} />
        {/* Other routes */}
      </Routes>
    </BrowserRouter>
  );
}
```

### 4. Wrap with AuthProvider

```tsx
import { AuthProvider } from './contexts/AuthContext';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        {/* Your routes */}
      </BrowserRouter>
    </AuthProvider>
  );
}
```

## Component Usage Examples

### LoginForm

```tsx
import { LoginForm } from './components/auth';

function CustomLoginPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center">
      <LoginForm
        onSuccess={() => navigate('/dashboard')}
        onRegisterClick={() => navigate('/register')}
        showRegisterLink={true}
        className="w-full max-w-md"
      />
    </div>
  );
}
```

### RegisterForm

```tsx
import { RegisterForm } from './components/auth';
import { UserRole } from './types/auth';

function CustomRegisterPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center">
      <RegisterForm
        onSuccess={() => navigate('/onboarding')}
        onLoginClick={() => navigate('/login')}
        defaultRole={UserRole.LAWYER}
        showLoginLink={true}
        className="w-full max-w-md"
      />
    </div>
  );
}
```

### RoleSwitcher

```tsx
import { RoleSwitcher } from './components/auth';

// In your header component
function Header() {
  return (
    <header className="bg-white shadow">
      <div className="flex justify-between items-center px-4 py-2">
        <Logo />
        <div className="flex items-center space-x-4">
          <RoleSwitcher 
            variant="compact"
            onRoleSwitch={(newRole) => {
              console.log('Switched to:', newRole);
              // Handle role switch (e.g., redirect, refresh data)
            }}
          />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}

// In a settings page
function SettingsPage() {
  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1>Account Settings</h1>
      
      <section className="mt-8">
        <h2>Role Management</h2>
        <RoleSwitcher 
          variant="buttons"
          showCurrentRole={true}
          className="mt-4"
        />
      </section>
    </div>
  );
}
```

## Testing the Authentication Flow

### Manual Testing Checklist

#### Login Flow
- [ ] Email validation works (invalid format shows error)
- [ ] Password validation works (empty field shows error)
- [ ] Remember me checkbox functions
- [ ] Password visibility toggle works
- [ ] Loading state shows during login
- [ ] Success redirects to intended page
- [ ] Error messages display for invalid credentials
- [ ] Form resets after successful login

#### Registration Flow
- [ ] Role selection step displays both options
- [ ] Cannot proceed without selecting a role
- [ ] Progress indicator shows correct step
- [ ] All form fields validate correctly
- [ ] Password strength requirements enforced
- [ ] Confirm password validation works
- [ ] Terms acceptance required
- [ ] Phone number validation (optional field)
- [ ] Success state shows after registration
- [ ] Appropriate redirect based on role

#### Role Switching
- [ ] Only shows for multi-role users
- [ ] Current role displayed correctly
- [ ] Available roles listed
- [ ] Role switch API call succeeds
- [ ] UI updates after role change
- [ ] Loading state during switch

### Accessibility Testing

#### Keyboard Navigation
- [ ] All form fields accessible via Tab
- [ ] Submit buttons accessible
- [ ] Dropdown menus keyboard navigable
- [ ] Focus indicators visible

#### Screen Reader Testing
- [ ] Form labels properly associated
- [ ] Error messages announced
- [ ] Required fields indicated
- [ ] Role descriptions readable

#### Visual Testing
- [ ] High contrast mode support
- [ ] Text scaling up to 200%
- [ ] Color-blind friendly indicators
- [ ] Focus indicators visible

### Responsive Design Testing

#### Mobile (< 768px)
- [ ] Forms stack vertically
- [ ] Touch targets adequate size
- [ ] Text remains readable
- [ ] No horizontal scrolling

#### Tablet (768px - 1024px)
- [ ] Layout adapts appropriately
- [ ] Forms remain usable
- [ ] Navigation accessible

#### Desktop (> 1024px)
- [ ] Side-by-side layouts work
- [ ] Marketing content displays
- [ ] Forms properly sized

## Common Integration Issues

### 1. TypeScript Errors

**Issue:** Import errors or type mismatches
**Solution:** Ensure all types are properly exported and imported

```tsx
// Correct import
import type { UserRole } from './types/auth';
import { UserRole as UserRoles } from './types/auth';
```

### 2. Styling Issues

**Issue:** Components don't match your design system
**Solution:** Override styles using className prop

```tsx
<LoginForm 
  className="custom-login-form"
  // Add custom styles in your CSS
/>
```

### 3. Validation Not Working

**Issue:** Form validation doesn't trigger
**Solution:** Check field names match validation rules

```tsx
// Ensure field names in formData match validation rules
const validationRules = {
  email: validationRules.email,  // Field name must match
  password: validationRules.password,
};
```

### 4. Role Switching Not Appearing

**Issue:** RoleSwitcher doesn't render
**Solution:** Ensure user has multiple roles

```tsx
// User must have multiple roles
const user = {
  roles: [UserRole.CONSUMER, UserRole.LAWYER], // Multiple roles required
  currentRole: UserRole.CONSUMER,
};
```

## Performance Optimization

### Code Splitting

```tsx
import { lazy, Suspense } from 'react';

const LoginPage = lazy(() => import('./pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage'));

function App() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Routes>
        <Route path="/auth/login" element={<LoginPage />} />
        <Route path="/auth/register" element={<RegisterPage />} />
      </Routes>
    </Suspense>
  );
}
```

### Form Performance

```tsx
import { memo } from 'react';

// Memoize components that don't change often
const MemoizedRoleSwitcher = memo(RoleSwitcher);
```

## Security Considerations

### Client-Side Validation
- Always validate on server-side as well
- Don't rely solely on client-side validation
- Sanitize inputs before sending to server

### Token Management
- Tokens are handled by AuthContext and authService
- Automatic refresh implemented
- Secure storage in localStorage

### HTTPS Required
- Always use HTTPS in production
- Secure cookie settings
- CSRF protection enabled

## Customization

### Styling

```tsx
// Override default styles
<LoginForm 
  className="custom-form"
/>

// CSS
.custom-form {
  @apply bg-gray-50 border-2 border-blue-500;
}

.custom-form .form-input {
  @apply border-green-500;
}
```

### Validation Rules

```tsx
// Custom validation
const customValidationRules = {
  ...validationRules,
  email: {
    ...validationRules.email,
    custom: (value: string) => {
      if (!value.endsWith('@company.com')) {
        return 'Must use company email';
      }
      return null;
    }
  }
};
```

### Error Messages

```tsx
// Custom error display
<ErrorDisplay 
  error={error}
  variant="banner"
  className="bg-red-50 border-red-200 text-red-800"
/>
```

## Deployment Checklist

### Environment Variables
- [ ] API endpoints configured
- [ ] Authentication URLs set
- [ ] CORS settings correct

### Build Configuration
- [ ] TypeScript compilation successful
- [ ] No console errors
- [ ] Bundle size optimized

### Testing
- [ ] All authentication flows tested
- [ ] Cross-browser compatibility verified
- [ ] Mobile responsiveness confirmed
- [ ] Accessibility requirements met

## Support

For issues or questions:
1. Check this integration guide
2. Review component documentation in README.md
3. Check TypeScript types in `types/auth.ts`
4. Verify AuthContext and authService integration

## Version Compatibility

- React 18+
- TypeScript 4.5+
- React Router 6+
- Tailwind CSS 3+