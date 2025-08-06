# Authentication Components

This directory contains all the authentication-related components for the LegalMatch frontend application. The authentication system provides a complete solution for user login, registration, and role management with a focus on security, user experience, and accessibility.

## Overview

The authentication system supports:
- **Multi-role users** (Consumer, Lawyer, Admin, Moderator)
- **Secure login and registration** with comprehensive validation
- **Role switching** for users with multiple roles
- **Professional UI/UX** with loading states and error handling
- **Responsive design** that works on all devices
- **Accessibility features** following WCAG guidelines

## Architecture

### Core Components

#### 1. **LoginForm** (`LoginForm.tsx`)
A comprehensive login form with:
- Email/password authentication
- Form validation with real-time feedback
- Remember me functionality
- Password visibility toggle
- Loading states and error handling
- Integration with AuthContext and authService

**Usage:**
```tsx
import { LoginForm } from '../components/auth';

<LoginForm
  onSuccess={() => navigate('/dashboard')}
  onRegisterClick={() => navigate('/register')}
  showRegisterLink={true}
/>
```

#### 2. **RegisterForm** (`RegisterForm.tsx`)
A multi-step registration form featuring:
- **Step 1:** Role selection (Consumer vs Lawyer)
- **Step 2:** Account details with comprehensive validation
- **Step 3:** Success confirmation
- Progress indicator
- Form validation with password strength requirements
- Terms and conditions acceptance

**Usage:**
```tsx
import { RegisterForm } from '../components/auth';

<RegisterForm
  onSuccess={() => navigate('/dashboard')}
  onLoginClick={() => navigate('/login')}
  defaultRole={UserRole.LAWYER}
/>
```

#### 3. **RoleSwitcher** (`RoleSwitcher.tsx`)
Role switching interface for multi-role users:
- **Dropdown variant:** Compact role selector
- **Buttons variant:** Full role switching interface
- **Compact variant:** Minimal role indicator
- Visual role indicators with icons and colors
- Seamless role switching with loading states

**Usage:**
```tsx
import { RoleSwitcher } from '../components/auth';

<RoleSwitcher
  variant="dropdown"
  showCurrentRole={true}
  onRoleSwitch={(newRole) => console.log('Switched to:', newRole)}
/>
```

### Utility Components

#### Form Utilities (`utils/`)

**FormValidation.ts**
- Comprehensive validation rules for all form fields
- Real-time validation with `useFormValidation` hook
- Custom validation functions for email, password, names, phone numbers
- Form-level validation with error aggregation

**FormInput.tsx**
- Enhanced input component with validation support
- Password visibility toggle
- Left/right icons support
- Error display integration
- Focus states and accessibility features
- Checkbox and Select variants included

**ErrorDisplay.tsx**
- Consistent error messaging across forms
- Inline and banner variants
- Support for single errors and error lists
- Accessible error announcements

**LoadingIndicator.tsx**
- Multiple loading variants (spinner, dots, pulse)
- Button loading integration
- Overlay loading for forms
- Configurable sizes and text

## Authentication Pages

### LoginPage (`pages/auth/LoginPage.tsx`)
Complete login page with:
- Marketing content highlighting platform benefits
- Integrated LoginForm component
- Responsive layout with professional design
- Navigation header and footer
- Redirect handling for authenticated users

### RegisterPage (`pages/auth/RegisterPage.tsx`)
Complete registration page featuring:
- Role-specific marketing content
- Integrated RegisterForm component
- Benefits showcase for both clients and lawyers
- Trust indicators and statistics
- Responsive design with professional layout

## Integration with Authentication System

### AuthContext Integration
All components integrate seamlessly with the existing AuthContext:

```tsx
import { useAuth } from '../../hooks/useAuth';

const { login, register, switchRole, isLoading, error, user } = useAuth();
```

### AuthService Integration
Components use the authService for API calls:
- Login/logout operations
- User registration
- Role switching
- Profile updates
- Token management

### Type Safety
Full TypeScript integration with:
- Comprehensive type definitions in `types/auth.ts`
- Type-safe form validation
- Proper error handling with typed responses

## Form Validation

### Validation Rules
- **Email:** RFC-compliant email validation
- **Password:** 8+ characters with uppercase, lowercase, number, and special character
- **Names:** 2-50 characters, letters/spaces/hyphens/apostrophes only
- **Phone:** South African format validation
- **Terms:** Required acceptance validation

### Real-time Validation
- Validation on blur for immediate feedback
- Form-level validation on submit
- Visual indicators for field states
- Accessible error announcements

## Responsive Design

### Breakpoints
- **Mobile:** < 768px - Stacked layout, full-width forms
- **Tablet:** 768px - 1024px - Adjusted spacing and sizing
- **Desktop:** > 1024px - Side-by-side layout with marketing content

### Accessibility Features
- **ARIA labels** and descriptions
- **Keyboard navigation** support
- **Screen reader** compatibility
- **Focus management** and visual indicators
- **Color contrast** compliance
- **Error announcements** for assistive technologies

## Styling and Theming

### Design System
- Consistent with existing UI components (Button, Input)
- Tailwind CSS for styling
- Custom color palette with primary/accent colors
- Professional shadows and borders

### Color Coding
- **Primary (Blue):** Main actions and branding
- **Green:** Success states and lawyer role
- **Blue:** Consumer role and information
- **Red:** Errors and validation issues
- **Purple:** Admin role
- **Orange:** Moderator role

## Security Features

### Client-side Security
- Password strength validation
- XSS protection through proper escaping
- CSRF protection via token-based authentication
- Secure token storage

### Validation Security
- Input sanitization
- SQL injection prevention through parameterized queries
- Rate limiting considerations
- Secure password requirements

## Usage Examples

### Basic Login Flow
```tsx
import { LoginPage } from '../pages/auth';

// In your router
<Route path="/auth/login" element={<LoginPage />} />
```

### Registration with Role Pre-selection
```tsx
import { RegisterPage } from '../pages/auth';

// Navigate with default role
navigate('/auth/register?role=LAWYER');
```

### Role Switching in Header
```tsx
import { RoleSwitcher } from '../components/auth';

<header>
  <RoleSwitcher 
    variant="compact" 
    onRoleSwitch={(role) => {
      // Handle role switch
      analytics.track('role_switched', { newRole: role });
    }}
  />
</header>
```

## Testing Considerations

### Unit Testing
- Form validation logic
- Component rendering with different props
- Error state handling
- Loading state management

### Integration Testing
- Complete authentication flows
- Role switching functionality
- Form submission and validation
- API integration

### E2E Testing
- User registration journey
- Login/logout flows
- Role switching scenarios
- Responsive design validation

## Performance Optimizations

### Code Splitting
- Lazy loading of authentication pages
- Dynamic imports for role-specific components

### Form Performance
- Debounced validation for real-time feedback
- Optimized re-renders with React.memo
- Efficient state management

### Bundle Size
- Tree-shaking friendly exports
- Minimal dependencies
- Optimized icon usage

## Future Enhancements

### Planned Features
- Social authentication (Google, LinkedIn)
- Two-factor authentication
- Password reset functionality
- Account verification flow
- Advanced role permissions

### Accessibility Improvements
- Enhanced screen reader support
- Voice navigation compatibility
- High contrast mode support
- Reduced motion preferences

## Troubleshooting

### Common Issues
1. **Validation not working:** Check form field names match validation rules
2. **Role switching fails:** Verify user has multiple roles assigned
3. **Styling issues:** Ensure Tailwind CSS is properly configured
4. **TypeScript errors:** Check import paths and type definitions

### Debug Mode
Enable debug logging by setting:
```typescript
localStorage.setItem('auth_debug', 'true');
```

## Contributing

When adding new authentication features:
1. Follow existing component patterns
2. Add comprehensive TypeScript types
3. Include proper validation
4. Ensure accessibility compliance
5. Add unit tests
6. Update this documentation

## Dependencies

### Required Packages
- `react` and `react-dom`
- `react-router-dom` for navigation
- `clsx` and `tailwind-merge` for styling
- Existing `authService` and `AuthContext`

### Optional Enhancements
- `react-hook-form` for advanced form handling
- `zod` for schema validation
- `framer-motion` for animations