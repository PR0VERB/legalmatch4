# Frontend Profile Switching Implementation

This document provides a comprehensive guide to the frontend profile switching system implementation for LegalMatch, enabling seamless role transitions between Consumer, Lawyer, and Admin roles.

## Overview

The profile switching system allows users with multiple roles to seamlessly switch between different role contexts without logging out and back in. This provides a smooth user experience for lawyers who are also consumers, or administrators who need to test different user perspectives.

## Architecture

### Core Components

#### 1. Type Definitions (`frontend/src/types/auth.ts`)
- **UserRole**: Enum for role types (`consumer`, `lawyer`, `admin`)
- **RoleInfo**: Interface for role metadata and permissions
- **UserWithRoles**: Extended user interface with role context
- **SwitchRoleRequest/Response**: API request/response types
- **RoleSwitchingState**: State management interface

#### 2. Utility Functions (`frontend/src/utils/roleUtils.ts`)
- **Role hierarchy and permissions management**
- **Navigation filtering based on roles**
- **Dashboard configuration per role**
- **Role validation and switching logic**
- **Color schemes and icons for roles**

#### 3. API Integration (`frontend/src/services/api.ts`)
- **switchRole()**: Switch active user role
- **getAvailableRoles()**: Fetch user's available roles
- **getCurrentRole()**: Get current active role
- **refreshRoleToken()**: Refresh role-aware authentication tokens
- **requestLawyerRole()**: Request lawyer role addition

#### 4. State Management (`frontend/src/hooks/useRoleSwitching.ts`)
- **Role switching logic with error handling**
- **Rate limiting management**
- **Permission checking utilities**
- **Role validation and caching**

#### 5. Authentication Context (`frontend/src/contexts/AuthContext.tsx`)
- **Enhanced with role-aware user management**
- **Role switching integration**
- **Token management for role contexts**

## Components

### Core UI Components

#### ProfileSwitcher (`frontend/src/components/ProfileSwitcher.tsx`)
Main role switching component with dropdown interface.

```tsx
import { ProfileSwitcher } from './components/ProfileSwitcher';

<ProfileSwitcher
  currentRole={currentRole}
  availableRoles={availableRoles}
  onRoleSwitch={handleRoleSwitch}
  isLoading={isLoading}
/>
```

**Features:**
- Dropdown with available roles
- Rate limiting indicators
- Error handling and retry logic
- Loading states and animations
- Mobile-responsive design

#### RoleIndicator (`frontend/src/components/RoleIndicator.tsx`)
Visual indicator showing current active role.

```tsx
import { RoleIndicator } from './components/RoleIndicator';

<RoleIndicator role="lawyer" size="md" showLabel={true} />
```

**Variants:**
- `RoleIndicator`: Basic role badge
- `CompactRoleIndicator`: Minimal version for tight spaces
- `RoleIndicatorWithTooltip`: With hover information
- `AnimatedRoleIndicator`: With transition animations
- `RoleIndicatorWithStatus`: With status indicators

#### RolePermissionGuard (`frontend/src/components/RolePermissionGuard.tsx`)
Conditional rendering based on roles and permissions.

```tsx
import { RolePermissionGuard, LawyerOnlyGuard } from './components/RolePermissionGuard';

<RolePermissionGuard 
  requiredRole="lawyer" 
  requiredPermissions={['read:consultations']}
  fallback={<div>Access denied</div>}
>
  <LawyerDashboard />
</RolePermissionGuard>

<LawyerOnlyGuard fallback={<div>Lawyer access required</div>}>
  <LawyerContent />
</LawyerOnlyGuard>
```

**Guard Types:**
- `ConsumerOnlyGuard`: Consumer role only
- `LawyerOnlyGuard`: Lawyer role only
- `AdminOnlyGuard`: Admin role only
- `LawyerOrAdminGuard`: Lawyer or Admin roles
- Custom permission-based guards

#### DualRoleNavigation (`frontend/src/components/DualRoleNavigation.tsx`)
Navigation that adapts to current role context.

```tsx
import { DualRoleNavigation } from './components/DualRoleNavigation';

<DualRoleNavigation
  currentRole={currentRole}
  onRoleSwitch={handleRoleSwitch}
/>
```

**Features:**
- Role-specific navigation items
- Integrated profile switcher
- Mobile-responsive menu
- Breadcrumb navigation
- Quick action buttons

### Layout Components

#### RoleAwareLayout (`frontend/src/components/RoleAwareLayout.tsx`)
Main layout wrapper with role-aware features.

```tsx
import { RoleAwareLayout } from './components/RoleAwareLayout';

<RoleAwareLayout showSidebar={true} showQuickActions={true}>
  <YourPageContent />
</RoleAwareLayout>
```

**Features:**
- Automatic role-based routing
- Sidebar with role-specific navigation
- Quick actions based on role
- Dashboard widget system
- Mobile-responsive design

#### DashboardLayout (`frontend/src/components/RoleAwareLayout.tsx`)
Role-specific dashboard layout with widgets.

```tsx
import { DashboardLayout } from './components/RoleAwareLayout';

<DashboardLayout currentRole={currentRole} />
```

## Usage Examples

### Basic Implementation

```tsx
import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { ProfileSwitcher } from '../components/ProfileSwitcher';
import { RoleIndicator } from '../components/RoleIndicator';
import { LawyerOnlyGuard } from '../components/RolePermissionGuard';

function MyComponent() {
  const { currentRole, availableRoles, switchRole } = useAuth();

  const handleRoleSwitch = async (newRole) => {
    try {
      await switchRole(newRole, 'User initiated switch');
      // Handle successful switch
    } catch (error) {
      console.error('Role switch failed:', error);
    }
  };

  return (
    <div>
      {/* Show current role */}
      <RoleIndicator role={currentRole} />
      
      {/* Role switcher */}
      <ProfileSwitcher
        currentRole={currentRole}
        availableRoles={availableRoles}
        onRoleSwitch={handleRoleSwitch}
      />
      
      {/* Conditional content */}
      <LawyerOnlyGuard>
        <div>This is only visible to lawyers</div>
      </LawyerOnlyGuard>
    </div>
  );
}
```

### Advanced Permission Checking

```tsx
import { useHasPermission, useHasRole } from '../hooks/useRoleSwitching';
import { RolePermissionGuard } from '../components/RolePermissionGuard';

function AdvancedComponent() {
  const canReadConsultations = useHasPermission('read:consultations');
  const isLawyer = useHasRole('lawyer');

  return (
    <div>
      {canReadConsultations && (
        <div>You can read consultations</div>
      )}
      
      <RolePermissionGuard 
        requiredPermissions={['write:consultations', 'read:clients']}
        requireAll={false} // Require any one permission
      >
        <ConsultationManager />
      </RolePermissionGuard>
    </div>
  );
}
```

### Custom Role-Aware Navigation

```tsx
import { filterNavigationByRole, getDashboardConfig } from '../utils/roleUtils';
import { useAuth } from '../contexts/AuthContext';

function CustomNavigation() {
  const { user, currentRole } = useAuth();
  
  const navigationItems = [
    { label: 'Dashboard', path: '/dashboard', roles: ['consumer', 'lawyer', 'admin'] },
    { label: 'Clients', path: '/clients', roles: ['lawyer'], permissions: ['read:clients'] },
    { label: 'Admin Panel', path: '/admin', roles: ['admin'] },
  ];

  const filteredNavigation = user ? filterNavigationByRole(navigationItems, user) : [];
  const dashboardConfig = getDashboardConfig(currentRole);

  return (
    <nav>
      {filteredNavigation.map(item => (
        <a key={item.path} href={item.path}>
          {item.label}
        </a>
      ))}
    </nav>
  );
}
```

## API Integration

### Role Switching Flow

```typescript
// 1. Check available roles
const availableRoles = await apiService.getAvailableRoles();

// 2. Validate role switch
const validation = validateRoleSwitch(currentRole, targetRole, availableRoles);
if (!validation.valid) {
  throw new Error(validation.reason);
}

// 3. Perform role switch
const response = await apiService.switchRole({
  new_role: targetRole,
  reason: 'User initiated switch',
  context: { source_page: window.location.pathname }
});

// 4. Update local state
updateUserContext(response);
```

### Error Handling

```typescript
try {
  await switchRole(targetRole);
} catch (error) {
  switch (error.response?.status) {
    case 403:
      // Role not available
      showError('You do not have access to this role');
      break;
    case 429:
      // Rate limited
      showError('Too many role switches. Please wait.');
      break;
    default:
      showError('Role switch failed. Please try again.');
  }
}
```

## Mobile Responsiveness

The profile switching system is fully responsive:

### Mobile Adaptations
- **Compact Profile Switcher**: Minimal UI for mobile screens
- **Touch-friendly interactions**: 44px minimum touch targets
- **Responsive navigation**: Collapsible mobile menu
- **Optimized layouts**: Single-column layouts on small screens

### Responsive Breakpoints
- **Mobile**: < 768px - Compact switcher, mobile menu
- **Tablet**: 768px - 1024px - Condensed navigation
- **Desktop**: > 1024px - Full feature set

## Performance Considerations

### Optimization Strategies
- **Role caching**: Cache available roles and permissions
- **Lazy loading**: Load role-specific components on demand
- **Memoization**: Memoize expensive role calculations
- **Efficient re-renders**: Minimize unnecessary component updates

### Bundle Size
- **Tree shaking**: Only import used components
- **Code splitting**: Split role-specific code into separate chunks
- **Lazy imports**: Dynamic imports for large role-specific features

## Security Considerations

### Client-Side Security
- **Token validation**: Verify role tokens on each request
- **Permission checking**: Always validate permissions client-side
- **Secure storage**: Store tokens securely in httpOnly cookies when possible
- **XSS protection**: Sanitize all user inputs and role data

### Server Validation
- **Always validate roles server-side**: Never trust client-side role information
- **Rate limiting**: Implement server-side rate limiting for role switches
- **Audit logging**: Log all role switch activities
- **Token refresh**: Implement secure token refresh mechanisms

## Testing

### Unit Tests
```typescript
// Test role switching logic
describe('useRoleSwitching', () => {
  it('should switch roles successfully', async () => {
    const { result } = renderHook(() => useRoleSwitching());
    await act(async () => {
      await result.current.switchRole('lawyer');
    });
    expect(result.current.currentRole).toBe('lawyer');
  });
});

// Test permission guards
describe('RolePermissionGuard', () => {
  it('should render children when user has required role', () => {
    render(
      <RolePermissionGuard requiredRole="lawyer">
        <div>Lawyer content</div>
      </RolePermissionGuard>
    );
    expect(screen.getByText('Lawyer content')).toBeInTheDocument();
  });
});
```

### Integration Tests
```typescript
// Test complete role switching flow
describe('Profile Switching Integration', () => {
  it('should complete full role switch flow', async () => {
    render(<ProfileSwitchingDemo />);
    
    // Click role switcher
    fireEvent.click(screen.getByRole('button', { name: /switch role/i }));
    
    // Select new role
    fireEvent.click(screen.getByText('Lawyer'));
    
    // Verify role change
    await waitFor(() => {
      expect(screen.getByText('Current role: Lawyer')).toBeInTheDocument();
    });
  });
});
```

## Troubleshooting

### Common Issues

#### Role Switch Fails
```typescript
// Check rate limiting
const rateLimitInfo = getRemainingSwitch();
if (!rateLimitInfo.canSwitch) {
  console.log(`Rate limited. Reset in ${rateLimitInfo.timeUntilReset} seconds`);
}

// Check available roles
const availableRoles = await apiService.getAvailableRoles();
console.log('Available roles:', availableRoles);

// Check permissions
const hasPermission = user.permissions.includes('required:permission');
console.log('Has permission:', hasPermission);
```

#### Navigation Issues
```typescript
// Verify role-based routing
const expectedPath = getDefaultRouteForRole(currentRole);
if (location.pathname !== expectedPath) {
  navigate(expectedPath);
}

// Check navigation filtering
const filteredNav = filterNavigationByRole(navigationItems, user);
console.log('Filtered navigation:', filteredNav);
```

#### Permission Guard Not Working
```typescript
// Debug permission checking
console.log('User permissions:', user.permissions);
console.log('Required permissions:', requiredPermissions);
console.log('Has all permissions:', hasAllPermissions(user, requiredPermissions));
```

## Demo Page

A comprehensive demo page is available at [`frontend/src/pages/ProfileSwitchingDemo.tsx`](./src/pages/ProfileSwitchingDemo.tsx) that showcases:

- All profile switching components
- Permission guard examples
- Role indicator variants
- Error handling demonstrations
- Mobile responsiveness
- Advanced features

To view the demo:
1. Navigate to `/profile-switching-demo`
2. Interact with the various components
3. Test role switching functionality
4. Observe responsive behavior on different screen sizes

## Future Enhancements

### Planned Features
- **Role scheduling**: Schedule automatic role switches
- **Role templates**: Predefined role configurations
- **Advanced analytics**: Role usage tracking and analytics
- **Bulk operations**: Batch role management for admins
- **Role inheritance**: Hierarchical role permissions

### Performance Improvements
- **Virtual scrolling**: For large role lists
- **Background sync**: Sync role changes in background
- **Offline support**: Cache roles for offline use
- **Progressive enhancement**: Graceful degradation for older browsers

## Conclusion

The frontend profile switching system provides a comprehensive, user-friendly solution for managing multiple user roles in the LegalMatch platform. It offers:

- **Seamless role transitions** with smooth animations
- **Comprehensive permission management** with flexible guards
- **Mobile-responsive design** for all devices
- **Robust error handling** and rate limiting
- **Extensible architecture** for future enhancements

The system is designed to scale with the platform's growth while maintaining excellent user experience and security standards.