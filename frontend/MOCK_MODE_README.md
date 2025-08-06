# LegalMatch Frontend - Mock Mode Documentation

## Overview

The LegalMatch frontend application includes a comprehensive mock mode that allows developers to work with realistic data without requiring a backend server. This mode is perfect for frontend development, testing, and demonstrations.

## Quick Start

1. **Clone and Setup**
   ```bash
   git clone <repository-url>
   cd legalmatch4/frontend
   npm install
   ```

2. **Configure Environment**
   ```bash
   cp .env.example .env
   # Edit .env to ensure VITE_USE_MOCK_SERVICES=true
   ```

3. **Start Development Server**
   ```bash
   npm run dev
   ```

4. **Access Application**
   - Open http://localhost:5173
   - Use any of the test users listed below to log in

## Test Users and Roles

### Client Users
| Email | Name | Role | Use Case |
|-------|------|------|----------|
| `john.doe@email.com` | John Doe | Client | General client testing |
| `sarah.johnson@email.com` | Sarah Johnson | Client | Multiple consultations |
| `michael.brown@email.com` | Michael Brown | Client | Document uploads |
| `emma.wilson@email.com` | Emma Wilson | Client | Payment scenarios |
| `david.taylor@email.com` | David Taylor | Client | Chat functionality |

### Lawyer Users
| Email | Name | Role | Specialization |
|-------|------|------|----------------|
| `alexandra.smith@lawfirm.co.za` | Alexandra Smith | Lawyer | Corporate Law |
| `thabo.mthembu@legal.co.za` | Thabo Mthembu | Lawyer | Criminal Law |
| `priya.patel@attorneys.co.za` | Priya Patel | Lawyer | Family Law |
| `johan.vandermerwe@law.co.za` | Johan van der Merwe | Lawyer | Property Law |
| `fatima.hassan@legal.co.za` | Fatima Hassan | Lawyer | Employment Law |

### Default Login Credentials
- **Password**: Any password will work in mock mode
- **Email**: Use any email from the tables above
- **Role Switching**: Available through the UI after login

## Available Features in Mock Mode

### ✅ Fully Functional Features
- **Authentication & Authorization**
  - Login/logout with test users
  - Role-based access control
  - Profile switching between client/lawyer roles
  
- **User Management**
  - User profiles and settings
  - Role-specific dashboards
  - Account information display

- **Legal Consultations**
  - Browse available lawyers
  - Book consultations
  - View consultation history
  - Consultation status management

- **Messaging System**
  - Real-time chat simulation
  - Message history
  - File attachments
  - Lawyer-client communication

- **Document Management**
  - Document upload simulation
  - Document preview
  - Document categorization
  - File type validation

- **Payment Processing**
  - Payment form validation
  - Payment history
  - Invoice generation
  - Payment status tracking

- **Lawyer Onboarding**
  - Multi-step registration wizard
  - Document verification simulation
  - Profile completion tracking
  - Approval workflow

### 🔄 Simulated Features
- **Network Requests**: Simulated with realistic delays (200-800ms)
- **File Uploads**: Validated but not actually stored
- **Email Notifications**: Logged to console
- **Payment Processing**: Simulated success/failure scenarios
- **Real-time Updates**: Simulated with timeouts

### ❌ Limitations
- **Data Persistence**: Changes reset on page refresh
- **File Storage**: Files are not actually saved
- **External Integrations**: Third-party services are mocked
- **Email Delivery**: No actual emails are sent

## Switching Between Mock and Real Backend

### Enable Mock Mode
```bash
# In .env file
VITE_USE_MOCK_SERVICES=true
```

### Disable Mock Mode (Use Real Backend)
```bash
# In .env file
VITE_USE_MOCK_SERVICES=false
VITE_API_BASE_URL=http://localhost:3001/api/v1
```

### Granular Control
You can also control individual services by modifying [`src/config/mockConfig.ts`](src/config/mockConfig.ts):

```typescript
export const mockConfig = {
  useMockAuth: true,    // Mock authentication
  useMockApi: true,     // Mock API calls
  useMockServices: true // Overall mock toggle
};
```

## Development Workflow

### 1. Feature Development
```bash
# Start with mock mode enabled
npm run dev

# Develop and test features with mock data
# All API calls will be intercepted and mocked
```

### 2. Testing Different Scenarios
```typescript
// Switch users in the UI or programmatically
import { mockUsers } from './src/data/mockData/users';

// Test with different user roles
const clientUser = mockUsers.find(u => u.id === 'user-1');
const lawyerUser = mockUsers.find(u => u.id === 'lawyer-user-1');
```

### 3. API Integration Testing
```bash
# Switch to real backend mode
VITE_USE_MOCK_SERVICES=false

# Test with actual backend
npm run dev
```

### 4. Mock Data Customization
Edit mock data files in [`src/data/mockData/`](src/data/mockData/):
- [`users.ts`](src/data/mockData/users.ts) - User accounts
- [`lawyers.ts`](src/data/mockData/lawyers.ts) - Lawyer profiles
- [`consultations.ts`](src/data/mockData/consultations.ts) - Consultation data
- [`messages.ts`](src/data/mockData/messages.ts) - Chat messages
- [`documents.ts`](src/data/mockData/documents.ts) - Document metadata
- [`payments.ts`](src/data/mockData/payments.ts) - Payment records

## Mock Services Architecture

### Core Components
- **[`MockAuthContext`](src/contexts/MockAuthContext.tsx)**: Handles authentication state
- **[`mockApi.ts`](src/services/mockApi.ts)**: Simulates API endpoints
- **[`useMockAuth`](src/hooks/useMockAuth.ts)**: Authentication hook
- **[`useMockApi`](src/hooks/useMockApi.ts)**: API interaction hook

### Service Layer
```typescript
// Mock services automatically intercept real API calls
import { apiService } from './services/api';

// This will use mock data when VITE_USE_MOCK_SERVICES=true
const users = await apiService.getUsers();
```

### Data Flow
1. Component makes API call
2. [`mockConfig.ts`](src/config/mockConfig.ts) determines routing
3. Mock service returns simulated data with realistic delays
4. Component receives data as if from real backend

## Environment Variables

### Required Variables
```bash
# Mock mode toggle
VITE_USE_MOCK_SERVICES=true

# Application info
VITE_APP_NAME=LegalMatch
VITE_APP_VERSION=1.0.0
```

### Optional Variables (for real backend)
```bash
# API configuration
VITE_API_BASE_URL=http://localhost:3001/api/v1

# External service keys (not needed in mock mode)
VITE_STRIPE_PUBLIC_KEY=pk_test_...
VITE_SUPABASE_URL=https://...
VITE_SUPABASE_ANON_KEY=...
```

## Troubleshooting

### Common Issues

#### 1. Mock Mode Not Working
```bash
# Check environment variable
echo $VITE_USE_MOCK_SERVICES

# Ensure .env file exists
ls -la .env

# Restart development server
npm run dev
```

#### 2. Login Issues
- Use any email from the test users list
- Any password will work in mock mode
- Check browser console for errors

#### 3. Data Not Loading
```typescript
// Check mock configuration
import { shouldUseMockServices } from './src/config/mockConfig';
console.log('Using mock services:', shouldUseMockServices());
```

#### 4. Network Errors
- Mock services simulate network delays
- Check browser Network tab to see intercepted requests
- Verify mock data files are properly imported

### Debug Mode
Enable detailed logging:
```typescript
// In mockConfig.ts
export const mockConfig = {
  // ... other config
  debug: true, // Add this for detailed logging
};
```

### Browser Console Commands
```javascript
// Check current user
console.log(window.__MOCK_AUTH_STATE__);

// View all mock data
console.log(window.__MOCK_DATA__);

// Toggle mock mode (requires page refresh)
localStorage.setItem('FORCE_MOCK_MODE', 'true');
```

## Performance Considerations

### Mock Delays
Realistic network delays are simulated:
- **Minimum**: 200ms
- **Maximum**: 800ms
- **Configurable** in [`mockConfig.ts`](src/config/mockConfig.ts)

### Memory Usage
- Mock data is loaded into memory
- Large datasets may impact performance
- Consider pagination for large lists

### Bundle Size
Mock services are only included in development builds:
```typescript
// Production builds exclude mock code
if (import.meta.env.DEV) {
  // Mock services only loaded in development
}
```

## Contributing to Mock Data

### Adding New Test Users
1. Edit [`src/data/mockData/users.ts`](src/data/mockData/users.ts)
2. Follow existing naming conventions
3. Include realistic South African contact details
4. Update this documentation

### Adding New Mock Endpoints
1. Add endpoint to [`src/services/mockApi.ts`](src/services/mockApi.ts)
2. Create corresponding mock data
3. Add realistic response delays
4. Include error scenarios

### Testing Mock Services
```bash
# Run tests with mock mode enabled
npm test

# Test specific mock functionality
npm test -- --grep "mock"
```

## Production Deployment

### Mock Mode in Production
Mock mode can be used for:
- **Demos**: Client presentations
- **Training**: User training environments
- **Testing**: QA environments

### Configuration
```bash
# Production with mock mode
VITE_USE_MOCK_SERVICES=true
NODE_ENV=production

# Build for production
npm run build
```

### Security Considerations
- Mock mode exposes test data
- Disable for production with real users
- Use environment-specific configurations

## Support

### Getting Help
1. Check this documentation
2. Review browser console for errors
3. Check [`src/config/mockConfig.ts`](src/config/mockConfig.ts) configuration
4. Verify environment variables

### Reporting Issues
When reporting mock mode issues, include:
- Environment variables
- Browser console errors
- Steps to reproduce
- Expected vs actual behavior

---

**Last Updated**: January 2025  
**Version**: 1.0.0  
**Maintainer**: LegalMatch Development Team