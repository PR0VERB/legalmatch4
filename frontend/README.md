# LegalMatch Frontend Application

A modern React-based frontend application for the LegalMatch platform, connecting clients with legal professionals. Built with TypeScript, React, and Vite for optimal development experience and performance.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn package manager

### Installation
```bash
# Clone the repository
git clone <repository-url>
cd legalmatch4/frontend

# Install dependencies
npm install

# Set up environment
cp .env.example .env

# Start development server
npm run dev
```

### Access the Application
- **Development Server**: http://localhost:5173
- **Mock Mode**: Enabled by default for development
- **Test Login**: Use any email from [MOCK_MODE_README.md](MOCK_MODE_README.md)

## 🎯 Features

### Core Functionality
- **User Authentication & Authorization**
  - Role-based access (Client/Lawyer)
  - Secure login/logout
  - Profile management

- **Legal Consultation Platform**
  - Browse and search lawyers
  - Book consultations
  - Consultation management
  - Real-time messaging

- **Document Management**
  - Secure document upload
  - Document categorization
  - File preview and download

- **Payment Processing**
  - Integrated payment system
  - Invoice generation
  - Payment history tracking

- **Lawyer Onboarding**
  - Multi-step registration wizard
  - Document verification
  - Profile completion tracking

## 🔧 Development Modes

### Mock Mode (Default)
Perfect for frontend development without backend dependencies.

```bash
# Enable mock mode (default)
VITE_USE_MOCK_SERVICES=true
npm run dev
```

**Benefits:**
- ✅ No backend required
- ✅ Realistic test data
- ✅ Simulated network delays
- ✅ Multiple test users and scenarios

**📖 Detailed Guide**: [MOCK_MODE_README.md](MOCK_MODE_README.md)

### Backend Integration Mode
Connect to real backend services.

```bash
# Disable mock mode
VITE_USE_MOCK_SERVICES=false
VITE_API_BASE_URL=http://localhost:3001/api/v1
npm run dev
```

## 📋 Available Scripts

```bash
# Development
npm run dev          # Start development server with HMR
npm run build        # Build for production
npm run preview      # Preview production build locally

# Code Quality
npm run lint         # Run ESLint
npm run lint:fix     # Fix ESLint issues automatically
npm run type-check   # Run TypeScript type checking

# Testing
npm test             # Run test suite
npm run test:watch   # Run tests in watch mode
npm run test:coverage # Generate coverage report
```

## 🌍 Environment Configuration

### Required Variables
```bash
# Mock mode toggle
VITE_USE_MOCK_SERVICES=true

# Application metadata
VITE_APP_NAME=LegalMatch
VITE_APP_VERSION=1.0.0
```

### Backend Integration Variables
```bash
# API Configuration
VITE_API_BASE_URL=http://localhost:3001/api/v1

# External Services (optional)
VITE_STRIPE_PUBLIC_KEY=pk_test_...
VITE_SUPABASE_URL=https://...
VITE_SUPABASE_ANON_KEY=...
```

### Environment Files
- `.env.example` - Template with all available variables
- `.env` - Local development configuration (git-ignored)
- `.env.production` - Production-specific variables

## 🏗️ Project Structure

```
frontend/
├── public/                 # Static assets
├── src/
│   ├── components/        # Reusable UI components
│   │   ├── auth/         # Authentication components
│   │   ├── ui/           # Base UI components
│   │   └── onboarding/   # Lawyer onboarding flow
│   ├── pages/            # Page components
│   ├── hooks/            # Custom React hooks
│   ├── contexts/         # React context providers
│   ├── services/         # API and external services
│   ├── data/
│   │   └── mockData/     # Mock data for development
│   ├── types/            # TypeScript type definitions
│   ├── utils/            # Utility functions
│   └── config/           # Configuration files
├── docs/                 # Additional documentation
└── scripts/              # Build and deployment scripts
```

## 🧪 Testing

### Test Users (Mock Mode)
| Role | Email | Use Case |
|------|-------|----------|
| Client | `john.doe@email.com` | General client testing |
| Client | `sarah.johnson@email.com` | Multiple consultations |
| Lawyer | `alexandra.smith@lawfirm.co.za` | Corporate law specialist |
| Lawyer | `thabo.mthembu@legal.co.za` | Criminal law specialist |

**Full list**: [MOCK_MODE_README.md](MOCK_MODE_README.md#test-users-and-roles)

### Running Tests
```bash
# Unit tests
npm test

# Integration tests
npm run test:integration

# E2E tests (requires backend)
npm run test:e2e
```

## 🔄 Switching Between Modes

### Quick Mode Switch
```bash
# Switch to mock mode
echo "VITE_USE_MOCK_SERVICES=true" > .env

# Switch to backend mode
echo "VITE_USE_MOCK_SERVICES=false" > .env
echo "VITE_API_BASE_URL=http://localhost:3001/api/v1" >> .env
```

### Automated Setup
```bash
# Use setup script (creates .env with mock settings)
npm run setup:mock

# Use setup script for backend mode
npm run setup:backend
```

## 📦 Dependencies

### Core Dependencies
- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **React Router** - Client-side routing
- **Tailwind CSS** - Styling framework

### State Management
- **React Query** - Server state management
- **React Context** - Client state management

### Form Handling
- **React Hook Form** - Form management
- **Zod** - Schema validation

### UI Components
- **Lucide React** - Icon library
- **React Hot Toast** - Notifications
- **React Dropzone** - File uploads

### Optional Dependencies
- **Supabase** - Backend services (when not using mock)
- **Stripe** - Payment processing
- **Socket.io** - Real-time communication

## 🚀 Deployment

### Production Build
```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

### Environment-Specific Builds
```bash
# Build with mock mode for demos
VITE_USE_MOCK_SERVICES=true npm run build

# Build for production with backend
VITE_USE_MOCK_SERVICES=false npm run build
```

### Deployment Platforms
- **Vercel**: Zero-config deployment
- **Netlify**: Static site hosting
- **AWS S3 + CloudFront**: Enterprise deployment
- **Docker**: Containerized deployment

## 🔧 Development Workflow

### 1. Feature Development
```bash
# Start with mock mode
npm run dev

# Develop features with realistic mock data
# Test different user scenarios
# Validate UI/UX without backend dependencies
```

### 2. Backend Integration
```bash
# Switch to backend mode
VITE_USE_MOCK_SERVICES=false npm run dev

# Test with real API endpoints
# Validate data flow and error handling
```

### 3. Production Testing
```bash
# Build and test production bundle
npm run build
npm run preview

# Test with production-like environment
```

## 📚 Additional Documentation

- **[Mock Mode Guide](MOCK_MODE_README.md)** - Comprehensive mock mode documentation
- **[Backend Architecture](BACKEND_ARCHITECTURE.md)** - Backend integration details
- **[Profile Switching](PROFILE_SWITCHING_README.md)** - User role management
- **[Frontend Analysis](FRONTEND_ANALYSIS_README.md)** - Technical architecture overview

## 🛠️ Troubleshooting

### Common Issues

#### Development Server Won't Start
```bash
# Clear node modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Check Node.js version
node --version  # Should be 18+
```

#### Mock Mode Not Working
```bash
# Verify environment variable
echo $VITE_USE_MOCK_SERVICES

# Check .env file exists
cat .env

# Restart development server
npm run dev
```

#### Build Errors
```bash
# Type check
npm run type-check

# Lint check
npm run lint

# Clear Vite cache
rm -rf node_modules/.vite
```

### Debug Mode
Enable detailed logging:
```typescript
// In src/config/mockConfig.ts
export const mockConfig = {
  debug: true, // Enable debug logging
  // ... other config
};
```

## 🤝 Contributing

### Development Setup
1. Fork the repository
2. Create a feature branch
3. Set up development environment
4. Make changes with tests
5. Submit pull request

### Code Standards
- **TypeScript**: Strict mode enabled
- **ESLint**: Enforced code style
- **Prettier**: Code formatting
- **Conventional Commits**: Commit message format

### Testing Requirements
- Unit tests for utilities and hooks
- Component tests for UI components
- Integration tests for user flows
- E2E tests for critical paths

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

### Getting Help
1. Check this documentation
2. Review [troubleshooting section](#troubleshooting)
3. Check existing GitHub issues
4. Create new issue with reproduction steps

### Reporting Bugs
Include in your bug report:
- Environment details (Node.js version, OS)
- Steps to reproduce
- Expected vs actual behavior
- Console errors and screenshots
- Environment variables (without sensitive data)

---

**Version**: 1.0.0  
**Last Updated**: January 2025  
**Maintainer**: LegalMatch Development Team
