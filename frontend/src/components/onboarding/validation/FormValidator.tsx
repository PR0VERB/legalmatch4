import React, { useCallback, useEffect, useState } from 'react';
import { useValidation } from '../../../hooks/useValidation';
import { ValidationMessageList } from './ValidationMessage';
import type { ValidationOptions } from '../../../hooks/useValidation';
import type { ZodSchema } from 'zod';

export interface FormValidatorProps {
  children: React.ReactNode;
  formData: Record<string, any>;
  schema?: ZodSchema;
  validationOptions?: ValidationOptions;
  onValidationChange?: (isValid: boolean, errors: Record<string, string>) => void;
  showValidationSummary?: boolean;
  validateOnMount?: boolean;
  className?: string;
}

export const FormValidator: React.FC<FormValidatorProps> = ({
  children,
  formData,
  schema,
  validationOptions = {},
  onValidationChange,
  showValidationSummary = true,
  validateOnMount = false,
  className = ''
}) => {
  const [isInitialized, setIsInitialized] = useState(false);

  const validation = useValidation(formData, {
    ...validationOptions,
    schema,
    crossFieldValidation: true
  });

  // Notify parent of validation changes
  useEffect(() => {
    if (onValidationChange) {
      onValidationChange(
        validation.validationState.isValid,
        validation.validationState.errors
      );
    }
  }, [validation.validationState.isValid, validation.validationState.errors, onValidationChange]);

  // Validate on mount if requested
  useEffect(() => {
    if (validateOnMount && !isInitialized) {
      validation.validateForm(formData);
      setIsInitialized(true);
    }
  }, [validateOnMount, validation, formData, isInitialized]);

  // Re-validate when form data changes
  useEffect(() => {
    if (isInitialized) {
      validation.validateForm(formData);
    }
  }, [formData, validation, isInitialized]);

  const hasErrors = validation.hasErrors;
  const hasWarnings = validation.hasWarnings;
  const messages = validation.validationState.messages;

  return (
    <div className={className}>
      {showValidationSummary && (hasErrors || hasWarnings) && (
        <div className="mb-6">
          <ValidationMessageList messages={messages} />
        </div>
      )}
      
      {children}
    </div>
  );
};

// Validation Summary component
export interface ValidationSummaryProps {
  errors: Record<string, string>;
  warnings?: Record<string, string>;
  title?: string;
  className?: string;
  maxHeight?: string;
  showFieldNames?: boolean;
}

export const ValidationSummary: React.FC<ValidationSummaryProps> = ({
  errors,
  warnings = {},
  title = 'Please fix the following issues:',
  className = '',
  maxHeight = 'max-h-48',
  showFieldNames = true
}) => {
  const errorMessages = Object.entries(errors).map(([field, message]) => ({
    field: showFieldNames ? field : undefined,
    message,
    severity: 'error' as const
  }));

  const warningMessages = Object.entries(warnings).map(([field, message]) => ({
    field: showFieldNames ? field : undefined,
    message,
    severity: 'warning' as const
  }));

  const allMessages = [...errorMessages, ...warningMessages];

  if (allMessages.length === 0) return null;

  return (
    <div className={`bg-red-50 border border-red-200 rounded-lg p-4 ${className}`}>
      <h4 className="text-sm font-medium text-red-800 mb-3">{title}</h4>
      <ValidationMessageList 
        messages={allMessages}
        maxHeight={maxHeight}
      />
    </div>
  );
};

// Step validation wrapper
export interface StepValidationWrapperProps {
  children: React.ReactNode;
  stepData: Record<string, any>;
  schema?: ZodSchema;
  onValidationChange?: (isValid: boolean) => void;
  showProgress?: boolean;
  className?: string;
}

export const StepValidationWrapper: React.FC<StepValidationWrapperProps> = ({
  children,
  stepData,
  schema,
  onValidationChange,
  showProgress = false,
  className = ''
}) => {
  const [validationProgress, setValidationProgress] = useState(0);

  const validation = useValidation(stepData, {
    schema,
    validateOnChange: true,
    crossFieldValidation: true
  });

  // Calculate validation progress
  useEffect(() => {
    if (schema && stepData) {
      const totalFields = Object.keys(stepData).length;
      const validFields = Object.keys(stepData).filter(field => 
        validation.isFieldValid(field)
      ).length;
      
      const progress = totalFields > 0 ? (validFields / totalFields) * 100 : 0;
      setValidationProgress(progress);
    }
  }, [stepData, validation, schema]);

  // Notify parent of validation state
  useEffect(() => {
    if (onValidationChange) {
      onValidationChange(validation.validationState.isValid);
    }
  }, [validation.validationState.isValid, onValidationChange]);

  return (
    <div className={className}>
      {showProgress && (
        <div className="mb-4">
          <div className="flex justify-between text-sm text-neutral-600 mb-1">
            <span>Validation Progress</span>
            <span>{Math.round(validationProgress)}%</span>
          </div>
          <div className="w-full bg-neutral-200 rounded-full h-2">
            <div 
              className="bg-primary-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${validationProgress}%` }}
            />
          </div>
        </div>
      )}

      <FormValidator
        formData={stepData}
        schema={schema}
        validationOptions={{
          validateOnChange: true,
          crossFieldValidation: true
        }}
      >
        {children}
      </FormValidator>
    </div>
  );
};

// Real-time validation status indicator
export interface ValidationStatusProps {
  isValid: boolean;
  isValidating: boolean;
  errorCount: number;
  warningCount: number;
  className?: string;
}

export const ValidationStatus: React.FC<ValidationStatusProps> = ({
  isValid,
  isValidating,
  errorCount,
  warningCount,
  className = ''
}) => {
  if (isValidating) {
    return (
      <div className={`flex items-center space-x-2 text-blue-600 ${className}`}>
        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
        <span className="text-sm">Validating...</span>
      </div>
    );
  }

  if (!isValid && errorCount > 0) {
    return (
      <div className={`flex items-center space-x-2 text-red-600 ${className}`}>
        <div className="w-4 h-4 bg-red-600 rounded-full flex items-center justify-center">
          <span className="text-white text-xs font-bold">!</span>
        </div>
        <span className="text-sm">
          {errorCount} error{errorCount !== 1 ? 's' : ''} found
        </span>
      </div>
    );
  }

  if (warningCount > 0) {
    return (
      <div className={`flex items-center space-x-2 text-yellow-600 ${className}`}>
        <div className="w-4 h-4 bg-yellow-600 rounded-full flex items-center justify-center">
          <span className="text-white text-xs font-bold">!</span>
        </div>
        <span className="text-sm">
          {warningCount} warning{warningCount !== 1 ? 's' : ''}
        </span>
      </div>
    );
  }

  if (isValid) {
    return (
      <div className={`flex items-center space-x-2 text-green-600 ${className}`}>
        <div className="w-4 h-4 bg-green-600 rounded-full flex items-center justify-center">
          <span className="text-white text-xs font-bold">✓</span>
        </div>
        <span className="text-sm">All fields valid</span>
      </div>
    );
  }

  return null;
};

// Validation context provider for nested components
export interface ValidationContextValue {
  validateField: (field: string, value: any) => Promise<void>;
  isFieldValid: (field: string) => boolean;
  getFieldError: (field: string) => string | undefined;
  getFieldWarning: (field: string) => string | undefined;
  isValidating: boolean;
  formIsValid: boolean;
}

export const ValidationContext = React.createContext<ValidationContextValue | null>(null);

export const useValidationContext = () => {
  const context = React.useContext(ValidationContext);
  if (!context) {
    throw new Error('useValidationContext must be used within a ValidationProvider');
  }
  return context;
};

export interface ValidationProviderProps {
  children: React.ReactNode;
  formData: Record<string, any>;
  schema?: ZodSchema;
  validationOptions?: ValidationOptions;
}

export const ValidationProvider: React.FC<ValidationProviderProps> = ({
  children,
  formData,
  schema,
  validationOptions
}) => {
  const validation = useValidation(formData, { ...validationOptions, schema });

  const contextValue: ValidationContextValue = {
    validateField: validation.validateField,
    isFieldValid: validation.isFieldValid,
    getFieldError: validation.getFieldError,
    getFieldWarning: validation.getFieldWarning,
    isValidating: validation.validationState.isValidating,
    formIsValid: validation.validationState.isValid
  };

  return (
    <ValidationContext.Provider value={contextValue}>
      {children}
    </ValidationContext.Provider>
  );
};