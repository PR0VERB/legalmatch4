/**
 * Simplified Register Form Component with Supabase Integration
 *
 * This component provides a basic registration form for the simplified authentication system,
 * supporting both legacy JWT and Supabase authentication during migration.
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuthSimple } from '../../contexts/AuthContextSimple';
import type { RegisterFormData, FormErrors, UserRoleSimple } from '../../types/auth-simple';
import { UserRoleSimple as UserRole, ROLE_DISPLAY_NAMES } from '../../types/auth-simple';

interface RegisterFormSimpleProps {
  onSuccess?: () => void;
  onLoginClick?: () => void;
  className?: string;
  showLoginLink?: boolean;
  redirectTo?: string;
  preferredProvider?: 'legacy' | 'supabase' | 'auto';
}

/**
 * Simple registration form component with basic validation
 */
export const RegisterFormSimple: React.FC<RegisterFormSimpleProps> = ({
  onSuccess,
  onLoginClick,
  className = '',
  showLoginLink = true,
  redirectTo,
  preferredProvider = 'auto'
}) => {
  const { register, isLoading, error, clearError, migrationMode, authProvider } = useAuthSimple();
  
  // Form state
  const [formData, setFormData] = useState<RegisterFormData>({
    email: '',
    password: '',
    confirmPassword: '',
    first_name: '',
    last_name: '',
    role: UserRole.CONSUMER,
    phone: '',
    acceptTerms: false
  });
  
  const [selectedProvider, setSelectedProvider] = useState<'legacy' | 'supabase' | 'auto'>(preferredProvider);
  
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  // Clear auth error when component mounts or form changes
  useEffect(() => {
    if (error) {
      clearError();
    }
  }, [formData]);

  // Basic validation
  const validateField = (name: string, value: string | boolean): string | undefined => {
    switch (name) {
      case 'email':
        if (!value) return 'Email is required';
        if (typeof value === 'string' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          return 'Invalid email format';
        }
        return undefined;
      
      case 'password':
        if (!value) return 'Password is required';
        if (typeof value === 'string') {
          if (value.length < 8) return 'Password must be at least 8 characters';
          if (!/[A-Z]/.test(value)) return 'Password must contain at least one uppercase letter';
          if (!/[a-z]/.test(value)) return 'Password must contain at least one lowercase letter';
          if (!/\d/.test(value)) return 'Password must contain at least one number';
        }
        return undefined;
      
      case 'confirmPassword':
        if (!value) return 'Please confirm your password';
        if (value !== formData.password) return 'Passwords do not match';
        return undefined;
      
      case 'first_name':
        if (!value) return 'First name is required';
        if (typeof value === 'string' && value.length < 1) return 'First name cannot be empty';
        return undefined;
      
      case 'last_name':
        if (!value) return 'Last name is required';
        if (typeof value === 'string' && value.length < 1) return 'Last name cannot be empty';
        return undefined;
      
      case 'phone':
        if (value && typeof value === 'string') {
          const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
          if (!phoneRegex.test(value.replace(/[\s\-\(\)]/g, ''))) {
            return 'Invalid phone number format';
          }
        }
        return undefined;
      
      case 'acceptTerms':
        if (!value) return 'You must accept the terms and conditions';
        return undefined;
      
      default:
        return undefined;
    }
  };

  // Validate all fields
  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};
    
    Object.keys(formData).forEach(key => {
      const value = formData[key as keyof RegisterFormData];
      // Only validate if value is defined (handles optional fields)
      if (value !== undefined) {
        const error = validateField(key, value);
        if (error) {
          newErrors[key] = error;
        }
      }
    });
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle input change
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Clear field error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: undefined
      }));
    }
  };

  // Handle input blur
  const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    
    setTouched(prev => ({
      ...prev,
      [name]: true
    }));
    
    const fieldValue = type === 'checkbox' ? checked : value;
    const error = validateField(name, fieldValue);
    if (error) {
      setErrors(prev => ({
        ...prev,
        [name]: error
      }));
    }
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Mark all fields as touched
    setTouched({
      email: true,
      password: true,
      confirmPassword: true,
      first_name: true,
      last_name: true,
      phone: true,
      role: true,
      acceptTerms: true
    });
    
    // Validate form
    if (!validateForm()) {
      return;
    }
    
    try {
      await register({
        email: formData.email,
        password: formData.password,
        first_name: formData.first_name,
        last_name: formData.last_name,
        role: formData.role,
        phone: formData.phone || undefined,
        provider: selectedProvider
      });
      
      // Call success callback
      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      // Error is handled by the auth context
      console.error('Registration failed:', error);
    }
  };

  return (
    <div className={`w-full max-w-md mx-auto ${className}`}>
      <div className="bg-white shadow-md rounded-lg px-8 pt-6 pb-8 mb-4">
        <div className="mb-6 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Create Account</h2>
          <p className="text-gray-600">Join us today! Please fill in your information.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Authentication Provider Selection (only show during migration) */}
          {migrationMode === 'dual' && (
            <div>
              <label htmlFor="provider" className="block text-sm font-medium text-gray-700 mb-1">
                Authentication Method
              </label>
              <select
                id="provider"
                name="provider"
                value={selectedProvider}
                onChange={(e) => setSelectedProvider(e.target.value as 'legacy' | 'supabase' | 'auto')}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                disabled={isLoading}
              >
                <option value="auto">Automatic (Recommended)</option>
                <option value="supabase">Modern Authentication</option>
                <option value="legacy">Legacy Authentication</option>
              </select>
              <p className="mt-1 text-xs text-gray-500">
                {selectedProvider === 'auto' && 'Automatically chooses the best authentication method'}
                {selectedProvider === 'supabase' && 'Uses modern Supabase authentication with enhanced security'}
                {selectedProvider === 'legacy' && 'Uses legacy JWT authentication'}
              </p>
            </div>
          )}

          {/* Name Fields */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="first_name" className="block text-sm font-medium text-gray-700 mb-1">
                First Name
              </label>
              <input
                type="text"
                id="first_name"
                name="first_name"
                value={formData.first_name}
                onChange={handleChange}
                onBlur={handleBlur}
                className={`w-full px-3 py-2 border rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  touched.first_name && errors.first_name
                    ? 'border-red-500 focus:ring-red-500 focus:border-red-500'
                    : 'border-gray-300'
                }`}
                placeholder="First name"
                disabled={isLoading}
                autoComplete="given-name"
              />
              {touched.first_name && errors.first_name && (
                <p className="mt-1 text-sm text-red-600">{errors.first_name}</p>
              )}
            </div>

            <div>
              <label htmlFor="last_name" className="block text-sm font-medium text-gray-700 mb-1">
                Last Name
              </label>
              <input
                type="text"
                id="last_name"
                name="last_name"
                value={formData.last_name}
                onChange={handleChange}
                onBlur={handleBlur}
                className={`w-full px-3 py-2 border rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  touched.last_name && errors.last_name
                    ? 'border-red-500 focus:ring-red-500 focus:border-red-500'
                    : 'border-gray-300'
                }`}
                placeholder="Last name"
                disabled={isLoading}
                autoComplete="family-name"
              />
              {touched.last_name && errors.last_name && (
                <p className="mt-1 text-sm text-red-600">{errors.last_name}</p>
              )}
            </div>
          </div>

          {/* Email Field */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
              Email Address
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              onBlur={handleBlur}
              className={`w-full px-3 py-2 border rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                touched.email && errors.email
                  ? 'border-red-500 focus:ring-red-500 focus:border-red-500'
                  : 'border-gray-300'
              }`}
              placeholder="Enter your email"
              disabled={isLoading}
              autoComplete="email"
            />
            {touched.email && errors.email && (
              <p className="mt-1 text-sm text-red-600">{errors.email}</p>
            )}
          </div>

          {/* Password Fields */}
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              onBlur={handleBlur}
              className={`w-full px-3 py-2 border rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                touched.password && errors.password
                  ? 'border-red-500 focus:ring-red-500 focus:border-red-500'
                  : 'border-gray-300'
              }`}
              placeholder="Create a password"
              disabled={isLoading}
              autoComplete="new-password"
            />
            {touched.password && errors.password && (
              <p className="mt-1 text-sm text-red-600">{errors.password}</p>
            )}
          </div>

          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
              Confirm Password
            </label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              onBlur={handleBlur}
              className={`w-full px-3 py-2 border rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                touched.confirmPassword && errors.confirmPassword
                  ? 'border-red-500 focus:ring-red-500 focus:border-red-500'
                  : 'border-gray-300'
              }`}
              placeholder="Confirm your password"
              disabled={isLoading}
              autoComplete="new-password"
            />
            {touched.confirmPassword && errors.confirmPassword && (
              <p className="mt-1 text-sm text-red-600">{errors.confirmPassword}</p>
            )}
          </div>

          {/* Role Selection */}
          <div>
            <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">
              Account Type
            </label>
            <select
              id="role"
              name="role"
              value={formData.role}
              onChange={handleChange}
              onBlur={handleBlur}
              className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                touched.role && errors.role
                  ? 'border-red-500 focus:ring-red-500 focus:border-red-500'
                  : 'border-gray-300'
              }`}
              disabled={isLoading}
            >
              <option value={UserRole.CONSUMER}>{ROLE_DISPLAY_NAMES[UserRole.CONSUMER]}</option>
              <option value={UserRole.LAWYER}>{ROLE_DISPLAY_NAMES[UserRole.LAWYER]}</option>
            </select>
            {touched.role && errors.role && (
              <p className="mt-1 text-sm text-red-600">{errors.role}</p>
            )}
          </div>

          {/* Phone Field (Optional) */}
          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
              Phone Number <span className="text-gray-500">(Optional)</span>
            </label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              onBlur={handleBlur}
              className={`w-full px-3 py-2 border rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                touched.phone && errors.phone
                  ? 'border-red-500 focus:ring-red-500 focus:border-red-500'
                  : 'border-gray-300'
              }`}
              placeholder="Enter your phone number"
              disabled={isLoading}
              autoComplete="tel"
            />
            {touched.phone && errors.phone && (
              <p className="mt-1 text-sm text-red-600">{errors.phone}</p>
            )}
          </div>

          {/* Terms Acceptance */}
          <div>
            <label className="flex items-start">
              <input
                type="checkbox"
                name="acceptTerms"
                checked={formData.acceptTerms}
                onChange={handleChange}
                onBlur={handleBlur}
                className={`mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded ${
                  touched.acceptTerms && errors.acceptTerms
                    ? 'border-red-500 focus:ring-red-500'
                    : ''
                }`}
                disabled={isLoading}
              />
              <span className="ml-2 text-sm text-gray-700">
                I accept the{' '}
                <Link to="/terms" className="text-blue-600 hover:text-blue-500 underline">
                  Terms of Service
                </Link>{' '}
                and{' '}
                <Link to="/privacy" className="text-blue-600 hover:text-blue-500 underline">
                  Privacy Policy
                </Link>
              </span>
            </label>
            {touched.acceptTerms && errors.acceptTerms && (
              <p className="mt-1 text-sm text-red-600">{errors.acceptTerms}</p>
            )}
          </div>

          {/* Error Display */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-md p-3">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm text-red-800">{error}</p>
                </div>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className={`w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed ${
              isLoading ? 'bg-blue-400' : ''
            }`}
          >
            {isLoading ? (
              <div className="flex items-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Creating account...
              </div>
            ) : (
              'Create Account'
            )}
          </button>

          {/* Migration Status Info */}
          {migrationMode !== 'legacy' && (
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm text-blue-800">
                    {migrationMode === 'dual' && 'We\'re upgrading our authentication system. You can choose your preferred method above.'}
                    {migrationMode === 'supabase' && 'Now using our new secure authentication system with enhanced features.'}
                  </p>
                </div>
              </div>
            </div>
          )}
        </form>

        {/* Login Link */}
        {showLoginLink && (
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Already have an account?{' '}
              {onLoginClick ? (
                <button
                  type="button"
                  onClick={onLoginClick}
                  className="font-medium text-blue-600 hover:text-blue-500 focus:outline-none focus:underline"
                >
                  Sign in here
                </button>
              ) : (
                <Link
                  to="/login"
                  className="font-medium text-blue-600 hover:text-blue-500 focus:outline-none focus:underline"
                >
                  Sign in here
                </Link>
              )}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default RegisterFormSimple;