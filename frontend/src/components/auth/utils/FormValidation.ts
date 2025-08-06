/**
 * Form validation utilities for authentication forms
 */

import React from 'react';
import { authService } from '../../../services/authService';

export interface ValidationRule {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  custom?: (value: string) => string | null;
}

export interface ValidationResult {
  isValid: boolean;
  error?: string;
}

export interface FormErrors {
  [key: string]: string;
}

/**
 * Validate a single field
 */
export function validateField(value: string, rules: ValidationRule): ValidationResult {
  // Required validation
  if (rules.required && (!value || value.trim() === '')) {
    return { isValid: false, error: 'This field is required' };
  }

  // Skip other validations if field is empty and not required
  if (!value || value.trim() === '') {
    return { isValid: true };
  }

  // Min length validation
  if (rules.minLength && value.length < rules.minLength) {
    return { 
      isValid: false, 
      error: `Must be at least ${rules.minLength} characters long` 
    };
  }

  // Max length validation
  if (rules.maxLength && value.length > rules.maxLength) {
    return { 
      isValid: false, 
      error: `Must be no more than ${rules.maxLength} characters long` 
    };
  }

  // Pattern validation
  if (rules.pattern && !rules.pattern.test(value)) {
    return { isValid: false, error: 'Invalid format' };
  }

  // Custom validation
  if (rules.custom) {
    const customError = rules.custom(value);
    if (customError) {
      return { isValid: false, error: customError };
    }
  }

  return { isValid: true };
}

/**
 * Validation rules for common fields
 */
export const validationRules = {
  email: {
    required: true,
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    custom: (value: string) => {
      if (!authService.validateEmail(value)) {
        return 'Please enter a valid email address';
      }
      return null;
    }
  },

  password: {
    required: true,
    minLength: 8,
    custom: (value: string) => {
      const validation = authService.validatePassword(value);
      if (!validation.isValid) {
        return validation.errors[0]; // Return first error
      }
      return null;
    }
  },

  confirmPassword: (originalPassword: string) => ({
    required: true,
    custom: (value: string) => {
      if (value !== originalPassword) {
        return 'Passwords do not match';
      }
      return null;
    }
  }),

  firstName: {
    required: true,
    minLength: 2,
    maxLength: 50,
    pattern: /^[a-zA-Z\s'-]+$/,
    custom: (value: string) => {
      if (!/^[a-zA-Z\s'-]+$/.test(value)) {
        return 'First name can only contain letters, spaces, hyphens, and apostrophes';
      }
      return null;
    }
  },

  lastName: {
    required: true,
    minLength: 2,
    maxLength: 50,
    pattern: /^[a-zA-Z\s'-]+$/,
    custom: (value: string) => {
      if (!/^[a-zA-Z\s'-]+$/.test(value)) {
        return 'Last name can only contain letters, spaces, hyphens, and apostrophes';
      }
      return null;
    }
  },

  phoneNumber: {
    required: false,
    pattern: /^(\+27|0)[6-8][0-9]{8}$/,
    custom: (value: string) => {
      if (value && !/^(\+27|0)[6-8][0-9]{8}$/.test(value.replace(/\s/g, ''))) {
        return 'Please enter a valid South African phone number';
      }
      return null;
    }
  },

  acceptTerms: {
    required: true,
    custom: (value: string) => {
      if (value !== 'true') {
        return 'You must accept the terms and conditions';
      }
      return null;
    }
  }
};

/**
 * Validate an entire form
 */
export function validateForm(
  formData: Record<string, string>, 
  fieldRules: Record<string, ValidationRule>
): { isValid: boolean; errors: FormErrors } {
  const errors: FormErrors = {};
  let isValid = true;

  Object.keys(fieldRules).forEach(fieldName => {
    const value = formData[fieldName] || '';
    const rules = fieldRules[fieldName];
    const result = validateField(value, rules);

    if (!result.isValid && result.error) {
      errors[fieldName] = result.error;
      isValid = false;
    }
  });

  return { isValid, errors };
}

/**
 * Real-time validation hook for forms
 */
export function useFormValidation(
  initialData: Record<string, string>,
  fieldRules: Record<string, ValidationRule>
) {
  const [formData, setFormData] = React.useState(initialData);
  const [errors, setErrors] = React.useState<FormErrors>({});
  const [touched, setTouched] = React.useState<Record<string, boolean>>({});

  const validateSingleField = (fieldName: string, value: string) => {
    const rules = fieldRules[fieldName];
    if (!rules) return;

    const result = validateField(value, rules);
    setErrors(prev => ({
      ...prev,
      [fieldName]: result.error || ''
    }));
  };

  const handleChange = (fieldName: string, value: string) => {
    setFormData(prev => ({ ...prev, [fieldName]: value }));
    
    // Validate if field has been touched
    if (touched[fieldName]) {
      validateSingleField(fieldName, value);
    }
  };

  const handleBlur = (fieldName: string) => {
    setTouched(prev => ({ ...prev, [fieldName]: true }));
    validateSingleField(fieldName, formData[fieldName] || '');
  };

  const validateAll = () => {
    const validation = validateForm(formData, fieldRules);
    setErrors(validation.errors);
    
    // Mark all fields as touched
    const allTouched = Object.keys(fieldRules).reduce((acc, key) => {
      acc[key] = true;
      return acc;
    }, {} as Record<string, boolean>);
    setTouched(allTouched);

    return validation.isValid;
  };

  const reset = () => {
    setFormData(initialData);
    setErrors({});
    setTouched({});
  };

  return {
    formData,
    errors,
    touched,
    handleChange,
    handleBlur,
    validateAll,
    reset,
    isValid: Object.keys(errors).length === 0 || Object.values(errors).every(error => !error)
  };
}