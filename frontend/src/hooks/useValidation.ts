import { useState, useCallback, useEffect, useRef } from 'react';
import { ZodSchema, ZodError, ZodObject } from 'zod';
import { debounce, crossFieldValidations } from '../utils/validationRules';
import type { ValidationMessage, ValidationSeverity } from '../utils/validationRules';

export interface ValidationState {
  isValid: boolean;
  isValidating: boolean;
  errors: Record<string, string>;
  warnings: Record<string, string>;
  messages: ValidationMessage[];
  touchedFields: Set<string>;
}

export interface ValidationOptions {
  validateOnChange?: boolean;
  validateOnBlur?: boolean;
  debounceMs?: number;
  schema?: ZodSchema;
  crossFieldValidation?: boolean;
}

export interface UseValidationReturn {
  validationState: ValidationState;
  validateField: (field: string, value: any) => Promise<void>;
  validateForm: (data: Record<string, any>) => Promise<boolean>;
  clearFieldValidation: (field: string) => void;
  clearAllValidation: () => void;
  markFieldTouched: (field: string) => void;
  isFieldValid: (field: string) => boolean;
  getFieldError: (field: string) => string | undefined;
  getFieldWarning: (field: string) => string | undefined;
  hasErrors: boolean;
  hasWarnings: boolean;
}

export const useValidation = (
  initialData: Record<string, any> = {},
  options: ValidationOptions = {}
): UseValidationReturn => {
  const {
    validateOnChange = true,
    validateOnBlur = true,
    debounceMs = 300,
    schema,
    crossFieldValidation = true
  } = options;

  const [validationState, setValidationState] = useState<ValidationState>({
    isValid: true,
    isValidating: false,
    errors: {},
    warnings: {},
    messages: [],
    touchedFields: new Set()
  });

  const formDataRef = useRef(initialData);
  const validationTimeoutRef = useRef<NodeJS.Timeout>();

  // Debounced validation function
  const debouncedValidate = useCallback(
    debounce(async (field: string, value: any, allData: Record<string, any>) => {
      setValidationState(prev => ({ ...prev, isValidating: true }));

      try {
        const errors = { ...validationState.errors };
        const warnings = { ...validationState.warnings };
        const messages: ValidationMessage[] = [];

        // Schema validation for specific field
        if (schema) {
          try {
            // For field-level validation, we'll validate the entire object
            // and extract field-specific errors
            const testData = { ...allData, [field]: value };
            await schema.parseAsync(testData);
            delete errors[field];
          } catch (error) {
            if (error instanceof ZodError) {
              const fieldError = error.errors.find(err =>
                err.path.length > 0 && err.path[0] === field
              );
              if (fieldError) {
                errors[field] = fieldError.message;
              }
            }
          }
        }

        // Cross-field validation
        if (crossFieldValidation) {
          const crossFieldMessages = Object.values(crossFieldValidations)
            .flatMap(validator => validator(allData));
          
          crossFieldMessages.forEach(msg => {
            if (msg.severity === 'error') {
              errors[msg.field] = msg.message;
            } else if (msg.severity === 'warning') {
              warnings[msg.field] = msg.message;
            }
            messages.push(msg);
          });
        }

        // Custom async validations could go here
        // await performAsyncValidation(field, value);

        const isValid = Object.keys(errors).length === 0;

        setValidationState(prev => ({
          ...prev,
          isValid,
          isValidating: false,
          errors,
          warnings,
          messages
        }));
      } catch (error) {
        console.error('Validation error:', error);
        setValidationState(prev => ({
          ...prev,
          isValidating: false,
          errors: {
            ...prev.errors,
            [field]: 'Validation failed'
          }
        }));
      }
    }, debounceMs),
    [schema, crossFieldValidation, debounceMs, validationState.errors, validationState.warnings]
  );

  // Validate a specific field
  const validateField = useCallback(async (field: string, value: any) => {
    formDataRef.current = { ...formDataRef.current, [field]: value };
    
    if (validateOnChange) {
      await debouncedValidate(field, value, formDataRef.current);
    }
  }, [debouncedValidate, validateOnChange]);

  // Validate entire form
  const validateForm = useCallback(async (data: Record<string, any>): Promise<boolean> => {
    formDataRef.current = data;
    setValidationState(prev => ({ ...prev, isValidating: true }));

    try {
      const errors: Record<string, string> = {};
      const warnings: Record<string, string> = {};
      const messages: ValidationMessage[] = [];

      // Schema validation
      if (schema) {
        try {
          await schema.parseAsync(data);
        } catch (error) {
          if (error instanceof ZodError) {
            error.errors.forEach(err => {
              const field = err.path.join('.');
              errors[field] = err.message;
            });
          }
        }
      }

      // Cross-field validation
      if (crossFieldValidation) {
        const crossFieldMessages = Object.values(crossFieldValidations)
          .flatMap(validator => validator(data));
        
        crossFieldMessages.forEach(msg => {
          if (msg.severity === 'error') {
            errors[msg.field] = msg.message;
          } else if (msg.severity === 'warning') {
            warnings[msg.field] = msg.message;
          }
          messages.push(msg);
        });
      }

      const isValid = Object.keys(errors).length === 0;

      setValidationState(prev => ({
        ...prev,
        isValid,
        isValidating: false,
        errors,
        warnings,
        messages
      }));

      return isValid;
    } catch (error) {
      console.error('Form validation error:', error);
      setValidationState(prev => ({
        ...prev,
        isValidating: false,
        isValid: false
      }));
      return false;
    }
  }, [schema, crossFieldValidation]);

  // Clear validation for a specific field
  const clearFieldValidation = useCallback((field: string) => {
    setValidationState(prev => {
      const errors = { ...prev.errors };
      const warnings = { ...prev.warnings };
      delete errors[field];
      delete warnings[field];

      return {
        ...prev,
        errors,
        warnings,
        messages: prev.messages.filter(msg => msg.field !== field),
        isValid: Object.keys(errors).length === 0
      };
    });
  }, []);

  // Clear all validation
  const clearAllValidation = useCallback(() => {
    setValidationState({
      isValid: true,
      isValidating: false,
      errors: {},
      warnings: {},
      messages: [],
      touchedFields: new Set()
    });
  }, []);

  // Mark field as touched
  const markFieldTouched = useCallback((field: string) => {
    setValidationState(prev => ({
      ...prev,
      touchedFields: new Set([...prev.touchedFields, field])
    }));
  }, []);

  // Helper functions
  const isFieldValid = useCallback((field: string) => {
    return !validationState.errors[field];
  }, [validationState.errors]);

  const getFieldError = useCallback((field: string) => {
    return validationState.touchedFields.has(field) ? validationState.errors[field] : undefined;
  }, [validationState.errors, validationState.touchedFields]);

  const getFieldWarning = useCallback((field: string) => {
    return validationState.touchedFields.has(field) ? validationState.warnings[field] : undefined;
  }, [validationState.warnings, validationState.touchedFields]);

  const hasErrors = Object.keys(validationState.errors).length > 0;
  const hasWarnings = Object.keys(validationState.warnings).length > 0;

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (validationTimeoutRef.current) {
        clearTimeout(validationTimeoutRef.current);
      }
    };
  }, []);

  return {
    validationState,
    validateField,
    validateForm,
    clearFieldValidation,
    clearAllValidation,
    markFieldTouched,
    isFieldValid,
    getFieldError,
    getFieldWarning,
    hasErrors,
    hasWarnings
  };
};

// Hook for real-time field validation
export const useFieldValidation = (
  fieldName: string,
  initialValue: any = '',
  validationOptions: ValidationOptions = {}
) => {
  const [value, setValue] = useState(initialValue);
  const [isTouched, setIsTouched] = useState(false);
  const validation = useValidation({ [fieldName]: initialValue }, validationOptions);

  const handleChange = useCallback(async (newValue: any) => {
    setValue(newValue);
    await validation.validateField(fieldName, newValue);
  }, [validation, fieldName]);

  const handleBlur = useCallback(() => {
    setIsTouched(true);
    validation.markFieldTouched(fieldName);
  }, [validation, fieldName]);

  const error = isTouched ? validation.getFieldError(fieldName) : undefined;
  const warning = isTouched ? validation.getFieldWarning(fieldName) : undefined;

  return {
    value,
    setValue: handleChange,
    onBlur: handleBlur,
    error,
    warning,
    isValid: validation.isFieldValid(fieldName),
    isValidating: validation.validationState.isValidating,
    isTouched
  };
};

// Hook for async validation
export const useAsyncValidation = <T>(
  validationFn: (value: T) => Promise<{ isValid: boolean; message?: string }>,
  debounceMs: number = 500
) => {
  const [isValidating, setIsValidating] = useState(false);
  const [result, setResult] = useState<{ isValid: boolean; message?: string } | null>(null);

  const debouncedValidate = useCallback(
    debounce(async (value: T) => {
      setIsValidating(true);
      try {
        const validationResult = await validationFn(value);
        setResult(validationResult);
      } catch (error) {
        setResult({ isValid: false, message: 'Validation failed' });
      } finally {
        setIsValidating(false);
      }
    }, debounceMs),
    [validationFn, debounceMs]
  );

  const validate = useCallback((value: T) => {
    debouncedValidate(value);
  }, [debouncedValidate]);

  return {
    validate,
    isValidating,
    result,
    isValid: result?.isValid ?? true,
    message: result?.message
  };
};