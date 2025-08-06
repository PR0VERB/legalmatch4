import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { cn } from '../../utils';
import Button from '../ui/Button';
import { 
  FormInput, 
  CheckboxInput, 
  ErrorDisplay, 
  ButtonLoading,
  validationRules,
  useFormValidation 
} from './utils';
import type { LoginRequest } from '../../types/auth';

interface LoginFormProps {
  onSuccess?: () => void;
  onRegisterClick?: () => void;
  className?: string;
  showRegisterLink?: boolean;
  redirectTo?: string;
}

/**
 * Login form component with validation and API integration
 */
export const LoginForm: React.FC<LoginFormProps> = ({
  onSuccess,
  onRegisterClick,
  className,
  showRegisterLink = true,
  redirectTo
}) => {
  const { login, isLoading, error, clearError } = useAuth();
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Form validation setup
  const {
    formData,
    errors,
    touched,
    handleChange,
    handleBlur,
    validateAll,
    reset
  } = useFormValidation(
    {
      email: '',
      password: '',
      rememberMe: 'false'
    },
    {
      email: validationRules.email,
      password: {
        required: true,
        minLength: 1 // Less strict for login
      }
    }
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Clear previous errors
    setSubmitError(null);
    clearError();

    // Validate form
    if (!validateAll()) {
      return;
    }

    try {
      const loginData: LoginRequest = {
        email: formData.email.trim(),
        password: formData.password,
        rememberMe: formData.rememberMe === 'true'
      };

      await login(loginData);
      
      // Reset form on success
      reset();
      
      // Call success callback
      if (onSuccess) {
        onSuccess();
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Login failed. Please try again.';
      setSubmitError(errorMessage);
    }
  };

  const handleRegisterClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (onRegisterClick) {
      onRegisterClick();
    }
  };

  return (
    <div className={cn('w-full max-w-md mx-auto', className)}>
      <div className="bg-white rounded-lg shadow-lg p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-neutral-900 mb-2">
            Welcome Back
          </h2>
          <p className="text-neutral-600">
            Sign in to your LegalMatch account
          </p>
        </div>

        {/* Error Display */}
        <ErrorDisplay error={submitError || error} variant="banner" />

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Email Field */}
          <FormInput
            label="Email Address"
            type="email"
            value={formData.email}
            onValueChange={(value) => handleChange('email', value)}
            onBlurCapture={() => handleBlur('email')}
            error={touched.email ? errors.email : undefined}
            placeholder="Enter your email address"
            leftIcon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
              </svg>
            }
            required
            autoComplete="email"
            disabled={isLoading}
          />

          {/* Password Field */}
          <FormInput
            label="Password"
            type="password"
            value={formData.password}
            onValueChange={(value) => handleChange('password', value)}
            onBlurCapture={() => handleBlur('password')}
            error={touched.password ? errors.password : undefined}
            placeholder="Enter your password"
            showPasswordToggle
            leftIcon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            }
            required
            autoComplete="current-password"
            disabled={isLoading}
          />

          {/* Remember Me & Forgot Password */}
          <div className="flex items-center justify-between">
            <CheckboxInput
              label="Remember me"
              checked={formData.rememberMe === 'true'}
              onChange={(e) => handleChange('rememberMe', e.target.checked ? 'true' : 'false')}
              disabled={isLoading}
            />
            
            <Link
              to="/auth/forgot-password"
              className="text-sm text-primary-600 hover:text-primary-500 transition-colors"
            >
              Forgot password?
            </Link>
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            disabled={isLoading}
            isLoading={isLoading}
          >
            <ButtonLoading isLoading={isLoading} loadingText="Signing in...">
              Sign In
            </ButtonLoading>
          </Button>
        </form>

        {/* Register Link */}
        {showRegisterLink && (
          <div className="mt-6 text-center">
            <p className="text-sm text-neutral-600">
              Don't have an account?{' '}
              <button
                onClick={handleRegisterClick}
                className="text-primary-600 hover:text-primary-500 font-medium transition-colors"
              >
                Create one here
              </button>
            </p>
          </div>
        )}

        {/* Divider */}
        <div className="mt-6">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-neutral-300" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-neutral-500">
                Secure login powered by LegalMatch
              </span>
            </div>
          </div>
        </div>

        {/* Security Notice */}
        <div className="mt-4 text-center">
          <p className="text-xs text-neutral-500">
            Your information is protected with enterprise-grade security
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;