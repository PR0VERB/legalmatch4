import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { cn } from '../../utils';
import Button from '../ui/Button';
import { 
  FormInput, 
  CheckboxInput, 
  SelectInput,
  ErrorDisplay, 
  ButtonLoading,
  validationRules,
  useFormValidation 
} from './utils';
import type { RegisterRequest, UserRole } from '../../types/auth';
import { UserRole as UserRoles } from '../../types/auth';

interface RegisterFormProps {
  onSuccess?: () => void;
  onLoginClick?: () => void;
  className?: string;
  showLoginLink?: boolean;
  defaultRole?: UserRole;
}

type RegistrationStep = 'role' | 'details' | 'verification';

/**
 * Multi-step registration form component with role selection
 */
export const RegisterForm: React.FC<RegisterFormProps> = ({
  onSuccess,
  onLoginClick,
  className,
  showLoginLink = true,
  defaultRole
}) => {
  const { register, isLoading, error, clearError } = useAuth();
  const [currentStep, setCurrentStep] = useState<RegistrationStep>('role');
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(defaultRole || null);

  // Form validation setup
  const initialData = {
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    phoneNumber: '',
    acceptTerms: 'false'
  };

  const {
    formData,
    errors,
    touched,
    handleChange,
    handleBlur,
    validateAll,
    reset
  } = useFormValidation(
    initialData,
    {
      email: validationRules.email,
      password: validationRules.password,
      confirmPassword: {
        required: true,
        custom: (value: string) => {
          if (value !== formData.password) {
            return 'Passwords do not match';
          }
          return null;
        }
      },
      firstName: validationRules.firstName,
      lastName: validationRules.lastName,
      phoneNumber: validationRules.phoneNumber,
      acceptTerms: validationRules.acceptTerms
    }
  );

  const roleOptions = [
    {
      value: UserRoles.CONSUMER,
      label: 'Consumer',
      description: 'I need legal services and want to find qualified lawyers',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      )
    },
    {
      value: UserRoles.LAWYER,
      label: 'Lawyer',
      description: 'I am a qualified lawyer offering legal services to clients',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      )
    }
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (currentStep === 'role') {
      if (!selectedRole) {
        setSubmitError('Please select your role to continue');
        return;
      }
      setCurrentStep('details');
      return;
    }

    if (currentStep === 'details') {
      // Clear previous errors
      setSubmitError(null);
      clearError();

      // Validate form
      if (!validateAll()) {
        return;
      }

      if (!selectedRole) {
        setSubmitError('Role selection is required');
        return;
      }

      try {
        const registerData: RegisterRequest = {
          email: formData.email.trim(),
          password: formData.password,
          firstName: formData.firstName.trim(),
          lastName: formData.lastName.trim(),
          role: selectedRole,
          phoneNumber: formData.phoneNumber.trim() || undefined,
          acceptTerms: formData.acceptTerms === 'true'
        };

        await register(registerData);
        
        // Reset form on success
        reset();
        setCurrentStep('verification');
        
        // Call success callback
        if (onSuccess) {
          onSuccess();
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Registration failed. Please try again.';
        setSubmitError(errorMessage);
      }
    }
  };

  const handleLoginClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (onLoginClick) {
      onLoginClick();
    }
  };

  const handleBackClick = () => {
    if (currentStep === 'details') {
      setCurrentStep('role');
    }
  };

  const renderRoleSelection = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-neutral-900 mb-2">
          Choose Your Role
        </h2>
        <p className="text-neutral-600">
          Select how you'll be using LegalMatch
        </p>
      </div>

      <div className="space-y-4">
        {roleOptions.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => setSelectedRole(option.value)}
            className={cn(
              'w-full p-6 border-2 rounded-lg text-left transition-all duration-200 hover:border-primary-300',
              selectedRole === option.value
                ? 'border-primary-500 bg-primary-50'
                : 'border-neutral-200 hover:bg-neutral-50'
            )}
          >
            <div className="flex items-start space-x-4">
              <div className={cn(
                'flex-shrink-0 p-2 rounded-lg',
                selectedRole === option.value
                  ? 'bg-primary-100 text-primary-600'
                  : 'bg-neutral-100 text-neutral-600'
              )}>
                {option.icon}
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-neutral-900 mb-1">
                  {option.label}
                </h3>
                <p className="text-neutral-600 text-sm">
                  {option.description}
                </p>
              </div>
              <div className={cn(
                'flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center',
                selectedRole === option.value
                  ? 'border-primary-500 bg-primary-500'
                  : 'border-neutral-300'
              )}>
                {selectedRole === option.value && (
                  <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                )}
              </div>
            </div>
          </button>
        ))}
      </div>

      <ErrorDisplay error={submitError} variant="banner" />
    </div>
  );

  const renderDetailsForm = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-neutral-900 mb-2">
          Create Your Account
        </h2>
        <p className="text-neutral-600">
          Registering as a <span className="font-medium text-primary-600">{selectedRole}</span>
        </p>
      </div>

      <ErrorDisplay error={submitError || error} variant="banner" />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormInput
          label="First Name"
          type="text"
          value={formData.firstName}
          onValueChange={(value) => handleChange('firstName', value)}
          onBlurCapture={() => handleBlur('firstName')}
          error={touched.firstName ? errors.firstName : undefined}
          placeholder="Enter your first name"
          required
          autoComplete="given-name"
          disabled={isLoading}
        />

        <FormInput
          label="Last Name"
          type="text"
          value={formData.lastName}
          onValueChange={(value) => handleChange('lastName', value)}
          onBlurCapture={() => handleBlur('lastName')}
          error={touched.lastName ? errors.lastName : undefined}
          placeholder="Enter your last name"
          required
          autoComplete="family-name"
          disabled={isLoading}
        />
      </div>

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

      <FormInput
        label="Phone Number (Optional)"
        type="tel"
        value={formData.phoneNumber}
        onValueChange={(value) => handleChange('phoneNumber', value)}
        onBlurCapture={() => handleBlur('phoneNumber')}
        error={touched.phoneNumber ? errors.phoneNumber : undefined}
        placeholder="e.g., 082 123 4567"
        helperText="South African phone number format"
        leftIcon={
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
          </svg>
        }
        autoComplete="tel"
        disabled={isLoading}
      />

      <FormInput
        label="Password"
        type="password"
        value={formData.password}
        onValueChange={(value) => handleChange('password', value)}
        onBlurCapture={() => handleBlur('password')}
        error={touched.password ? errors.password : undefined}
        placeholder="Create a strong password"
        showPasswordToggle
        helperText="Must be at least 8 characters with uppercase, lowercase, number, and special character"
        leftIcon={
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        }
        required
        autoComplete="new-password"
        disabled={isLoading}
      />

      <FormInput
        label="Confirm Password"
        type="password"
        value={formData.confirmPassword}
        onValueChange={(value) => handleChange('confirmPassword', value)}
        onBlurCapture={() => handleBlur('confirmPassword')}
        error={touched.confirmPassword ? errors.confirmPassword : undefined}
        placeholder="Confirm your password"
        showPasswordToggle
        leftIcon={
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        }
        required
        autoComplete="new-password"
        disabled={isLoading}
      />

      <div className="space-y-2">
        <CheckboxInput
          label="I accept the Terms of Service and Privacy Policy"
          checked={formData.acceptTerms === 'true'}
          onChange={(e) => handleChange('acceptTerms', e.target.checked ? 'true' : 'false')}
          error={touched.acceptTerms ? errors.acceptTerms : undefined}
          required
          disabled={isLoading}
        />
        <p className="text-xs text-neutral-500 ml-6">
          By registering, you agree to our{' '}
          <Link to="/terms" className="text-primary-600 hover:text-primary-500">
            Terms of Service
          </Link>{' '}
          and{' '}
          <Link to="/privacy" className="text-primary-600 hover:text-primary-500">
            Privacy Policy
          </Link>
        </p>
      </div>
    </div>
  );

  const renderVerification = () => (
    <div className="text-center space-y-6">
      <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
        <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      </div>
      
      <div>
        <h2 className="text-2xl font-bold text-neutral-900 mb-2">
          Registration Successful!
        </h2>
        <p className="text-neutral-600">
          Welcome to LegalMatch! Your account has been created successfully.
        </p>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-800">
          {selectedRole === UserRoles.LAWYER 
            ? 'As a lawyer, you can now complete your professional profile and start connecting with clients.'
            : 'You can now start searching for qualified lawyers and book consultations.'
          }
        </p>
      </div>
    </div>
  );

  return (
    <div className={cn('w-full max-w-md mx-auto', className)}>
      <div className="bg-white rounded-lg shadow-lg p-8">
        {/* Progress Indicator */}
        {currentStep !== 'verification' && (
          <div className="mb-8">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-neutral-700">
                Step {currentStep === 'role' ? '1' : '2'} of 2
              </span>
              <span className="text-sm text-neutral-500">
                {currentStep === 'role' ? 'Role Selection' : 'Account Details'}
              </span>
            </div>
            <div className="w-full bg-neutral-200 rounded-full h-2">
              <div 
                className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                style={{ width: currentStep === 'role' ? '50%' : '100%' }}
              />
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {currentStep === 'role' && renderRoleSelection()}
          {currentStep === 'details' && renderDetailsForm()}
          {currentStep === 'verification' && renderVerification()}

          {/* Form Actions */}
          {currentStep !== 'verification' && (
            <div className="mt-8 space-y-4">
              <div className="flex space-x-4">
                {currentStep === 'details' && (
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    className="flex-1"
                    onClick={handleBackClick}
                    disabled={isLoading}
                  >
                    Back
                  </Button>
                )}
                
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className={currentStep === 'role' ? 'w-full' : 'flex-1'}
                  disabled={isLoading || (currentStep === 'role' && !selectedRole)}
                  isLoading={isLoading && currentStep === 'details'}
                >
                  <ButtonLoading 
                    isLoading={isLoading && currentStep === 'details'} 
                    loadingText="Creating account..."
                  >
                    {currentStep === 'role' ? 'Continue' : 'Create Account'}
                  </ButtonLoading>
                </Button>
              </div>
            </div>
          )}
        </form>

        {/* Login Link */}
        {showLoginLink && currentStep !== 'verification' && (
          <div className="mt-6 text-center">
            <p className="text-sm text-neutral-600">
              Already have an account?{' '}
              <button
                onClick={handleLoginClick}
                className="text-primary-600 hover:text-primary-500 font-medium transition-colors"
              >
                Sign in here
              </button>
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default RegisterForm;