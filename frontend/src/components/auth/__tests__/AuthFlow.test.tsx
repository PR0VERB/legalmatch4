import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../../../contexts/AuthContext';
import { LoginForm } from '../LoginForm';
import { RegisterForm } from '../RegisterForm';
import { RoleSwitcher } from '../RoleSwitcher';
import { UserRole } from '../../../types/auth';

// Mock the auth service
jest.mock('../../../services/authService', () => ({
  authService: {
    validateEmail: jest.fn(() => true),
    validatePassword: jest.fn(() => ({ isValid: true, errors: [] })),
  },
}));

// Mock the useAuth hook
const mockUseAuth = {
  login: jest.fn(),
  register: jest.fn(),
  switchRole: jest.fn(),
  isLoading: false,
  error: null,
  user: null,
  clearError: jest.fn(),
};

jest.mock('../../../hooks/useAuth', () => ({
  useAuth: () => mockUseAuth,
}));

// Test wrapper component
const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <BrowserRouter>
    <AuthProvider>
      {children}
    </AuthProvider>
  </BrowserRouter>
);

describe('Authentication Flow', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('LoginForm', () => {
    it('renders login form with all required fields', () => {
      render(
        <TestWrapper>
          <LoginForm />
        </TestWrapper>
      );

      expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/remember me/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
    });

    it('validates required fields', async () => {
      render(
        <TestWrapper>
          <LoginForm />
        </TestWrapper>
      );

      const submitButton = screen.getByRole('button', { name: /sign in/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/this field is required/i)).toBeInTheDocument();
      });
    });

    it('calls login function with correct data', async () => {
      render(
        <TestWrapper>
          <LoginForm />
        </TestWrapper>
      );

      const emailInput = screen.getByLabelText(/email address/i);
      const passwordInput = screen.getByLabelText(/password/i);
      const submitButton = screen.getByRole('button', { name: /sign in/i });

      fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
      fireEvent.change(passwordInput, { target: { value: 'password123' } });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockUseAuth.login).toHaveBeenCalledWith({
          email: 'test@example.com',
          password: 'password123',
          rememberMe: false,
        });
      });
    });
  });

  describe('RegisterForm', () => {
    it('renders role selection step initially', () => {
      render(
        <TestWrapper>
          <RegisterForm />
        </TestWrapper>
      );

      expect(screen.getByText(/choose your role/i)).toBeInTheDocument();
      expect(screen.getByText(/consumer/i)).toBeInTheDocument();
      expect(screen.getByText(/lawyer/i)).toBeInTheDocument();
    });

    it('progresses to details step after role selection', async () => {
      render(
        <TestWrapper>
          <RegisterForm />
        </TestWrapper>
      );

      const consumerOption = screen.getByText(/consumer/i).closest('button');
      fireEvent.click(consumerOption!);

      const continueButton = screen.getByRole('button', { name: /continue/i });
      fireEvent.click(continueButton);

      await waitFor(() => {
        expect(screen.getByText(/create your account/i)).toBeInTheDocument();
      });
    });

    it('validates all required fields in details step', async () => {
      render(
        <TestWrapper>
          <RegisterForm />
        </TestWrapper>
      );

      // Select role and continue
      const consumerOption = screen.getByText(/consumer/i).closest('button');
      fireEvent.click(consumerOption!);
      fireEvent.click(screen.getByRole('button', { name: /continue/i }));

      await waitFor(() => {
        expect(screen.getByText(/create your account/i)).toBeInTheDocument();
      });

      // Try to submit without filling fields
      const createAccountButton = screen.getByRole('button', { name: /create account/i });
      fireEvent.click(createAccountButton);

      await waitFor(() => {
        expect(screen.getAllByText(/this field is required/i)).toHaveLength(5); // firstName, lastName, email, password, terms
      });
    });
  });

  describe('RoleSwitcher', () => {
    const mockUser = {
      id: '1',
      email: 'test@example.com',
      firstName: 'Test',
      lastName: 'User',
      roles: [UserRole.CONSUMER, UserRole.LAWYER],
      currentRole: UserRole.CONSUMER,
      isActive: true,
      isVerified: true,
      createdAt: '2024-01-01',
      updatedAt: '2024-01-01',
    };

    beforeEach(() => {
      mockUseAuth.user = mockUser;
    });

    it('renders role switcher for multi-role users', () => {
      render(
        <TestWrapper>
          <RoleSwitcher />
        </TestWrapper>
      );

      expect(screen.getByText(/consumer/i)).toBeInTheDocument();
    });

    it('does not render for single-role users', () => {
      mockUseAuth.user = { ...mockUser, roles: [UserRole.CONSUMER] };

      const { container } = render(
        <TestWrapper>
          <RoleSwitcher />
        </TestWrapper>
      );

      expect(container.firstChild).toBeNull();
    });

    it('calls switchRole when role is selected', async () => {
      render(
        <TestWrapper>
          <RoleSwitcher variant="dropdown" />
        </TestWrapper>
      );

      // Open dropdown
      const dropdownButton = screen.getByRole('button');
      fireEvent.click(dropdownButton);

      // Select lawyer role
      const lawyerOption = screen.getByText(/lawyer/i);
      fireEvent.click(lawyerOption);

      await waitFor(() => {
        expect(mockUseAuth.switchRole).toHaveBeenCalledWith(UserRole.LAWYER);
      });
    });
  });

  describe('Accessibility', () => {
    it('login form has proper ARIA labels', () => {
      render(
        <TestWrapper>
          <LoginForm />
        </TestWrapper>
      );

      const emailInput = screen.getByLabelText(/email address/i);
      const passwordInput = screen.getByLabelText(/password/i);

      expect(emailInput).toHaveAttribute('aria-required', 'true');
      expect(passwordInput).toHaveAttribute('aria-required', 'true');
    });

    it('error messages have proper ARIA roles', async () => {
      render(
        <TestWrapper>
          <LoginForm />
        </TestWrapper>
      );

      const submitButton = screen.getByRole('button', { name: /sign in/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        const errorMessage = screen.getByText(/this field is required/i);
        expect(errorMessage).toHaveAttribute('role', 'alert');
      });
    });

    it('form inputs support keyboard navigation', () => {
      render(
        <TestWrapper>
          <LoginForm />
        </TestWrapper>
      );

      const emailInput = screen.getByLabelText(/email address/i);
      const passwordInput = screen.getByLabelText(/password/i);

      expect(emailInput).toHaveAttribute('tabIndex', '0');
      expect(passwordInput).toHaveAttribute('tabIndex', '0');
    });
  });

  describe('Responsive Design', () => {
    it('forms adapt to mobile viewport', () => {
      // Mock mobile viewport
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 375,
      });

      render(
        <TestWrapper>
          <LoginForm />
        </TestWrapper>
      );

      const form = screen.getByRole('form');
      expect(form).toHaveClass('w-full');
    });

    it('registration form shows progress indicator', () => {
      render(
        <TestWrapper>
          <RegisterForm />
        </TestWrapper>
      );

      expect(screen.getByText(/step 1 of 2/i)).toBeInTheDocument();
    });
  });
});