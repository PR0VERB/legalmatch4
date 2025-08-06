import React, { useCallback, useEffect, useState } from 'react';
import { useValidation } from '../../../hooks/useValidation';
import { InlineValidation, ValidationIndicator } from './ValidationMessage';
import type { ValidationOptions } from '../../../hooks/useValidation';
import type { ZodSchema } from 'zod';

export interface FieldValidatorProps {
  name: string;
  value: any;
  onChange: (value: any) => void;
  onBlur?: () => void;
  children: React.ReactElement;
  schema?: ZodSchema;
  validationOptions?: ValidationOptions;
  showValidationIndicator?: boolean;
  validateOnMount?: boolean;
  className?: string;
  formData?: Record<string, any>;
}

export const FieldValidator: React.FC<FieldValidatorProps> = ({
  name,
  value,
  onChange,
  onBlur,
  children,
  schema,
  validationOptions = {},
  showValidationIndicator = false,
  validateOnMount = false,
  className = '',
  formData = {}
}) => {
  const [isTouched, setIsTouched] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  const validation = useValidation(
    { [name]: value, ...formData },
    { ...validationOptions, schema }
  );

  // Handle field change
  const handleChange = useCallback(async (newValue: any) => {
    onChange(newValue);
    if (isTouched || validationOptions.validateOnChange !== false) {
      await validation.validateField(name, newValue);
    }
  }, [onChange, validation, name, isTouched, validationOptions.validateOnChange]);

  // Handle field blur
  const handleBlur = useCallback(() => {
    setIsTouched(true);
    validation.markFieldTouched(name);
    onBlur?.();
  }, [validation, name, onBlur]);

  // Validate on mount if requested
  useEffect(() => {
    if (validateOnMount && !isInitialized) {
      validation.validateField(name, value);
      setIsInitialized(true);
    }
  }, [validateOnMount, validation, name, value, isInitialized]);

  // Update validation when form data changes
  useEffect(() => {
    if (isTouched) {
      validation.validateField(name, value);
    }
  }, [formData, validation, name, value, isTouched]);

  const error = isTouched ? validation.getFieldError(name) : undefined;
  const warning = isTouched ? validation.getFieldWarning(name) : undefined;
  const isValid = validation.isFieldValid(name);
  const isValidating = validation.validationState.isValidating;

  // Clone the child element and add validation props
  const childElement = React.cloneElement(children, {
    value,
    onChange: handleChange,
    onBlur: handleBlur,
    error: error,
    'aria-invalid': !!error,
    'aria-describedby': error ? `${name}-error` : undefined,
    className: `${children.props.className || ''} ${error ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}`
  });

  return (
    <div className={`space-y-1 ${className}`}>
      <div className="relative">
        {childElement}
        
        {showValidationIndicator && (
          <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
            <ValidationIndicator
              isValidating={isValidating}
              isValid={isValid && isTouched}
              hasError={!!error}
            />
          </div>
        )}
      </div>

      <InlineValidation
        error={error}
        warning={warning}
      />
    </div>
  );
};

// Enhanced Input component with built-in validation
export interface ValidatedInputProps {
  name: string;
  label?: string;
  type?: string;
  placeholder?: string;
  value: any;
  onChange: (value: any) => void;
  onBlur?: () => void;
  schema?: ZodSchema;
  validationOptions?: ValidationOptions;
  showValidationIndicator?: boolean;
  validateOnMount?: boolean;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  inputClassName?: string;
  formData?: Record<string, any>;
  helpText?: string;
}

export const ValidatedInput: React.FC<ValidatedInputProps> = ({
  name,
  label,
  type = 'text',
  placeholder,
  value,
  onChange,
  onBlur,
  schema,
  validationOptions,
  showValidationIndicator = true,
  validateOnMount = false,
  required = false,
  disabled = false,
  className = '',
  inputClassName = '',
  formData,
  helpText
}) => {
  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = type === 'number' ? parseFloat(e.target.value) || 0 : e.target.value;
    onChange(newValue);
  }, [onChange, type]);

  return (
    <FieldValidator
      name={name}
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      schema={schema}
      validationOptions={validationOptions}
      showValidationIndicator={showValidationIndicator}
      validateOnMount={validateOnMount}
      className={className}
      formData={formData}
    >
      <div className="space-y-1">
        {label && (
          <label 
            htmlFor={name}
            className="block text-sm font-medium text-neutral-700"
          >
            {label}
            {required && <span className="text-red-500 ml-1">*</span>}
          </label>
        )}
        
        <input
          id={name}
          name={name}
          type={type}
          placeholder={placeholder}
          value={value || ''}
          onChange={handleChange}
          onBlur={onBlur}
          disabled={disabled}
          required={required}
          className={`
            w-full px-3 py-2 border border-neutral-300 rounded-md
            focus:ring-primary-500 focus:border-primary-500
            disabled:bg-neutral-50 disabled:text-neutral-500
            ${inputClassName}
          `}
        />
        
        {helpText && (
          <p className="text-xs text-neutral-500">{helpText}</p>
        )}
      </div>
    </FieldValidator>
  );
};

// Enhanced Select component with validation
export interface ValidatedSelectProps {
  name: string;
  label?: string;
  value: any;
  onChange: (value: any) => void;
  onBlur?: () => void;
  options: Array<{ value: string; label: string; disabled?: boolean }>;
  placeholder?: string;
  schema?: ZodSchema;
  validationOptions?: ValidationOptions;
  showValidationIndicator?: boolean;
  validateOnMount?: boolean;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  selectClassName?: string;
  formData?: Record<string, any>;
  helpText?: string;
}

export const ValidatedSelect: React.FC<ValidatedSelectProps> = ({
  name,
  label,
  value,
  onChange,
  onBlur,
  options,
  placeholder,
  schema,
  validationOptions,
  showValidationIndicator = true,
  validateOnMount = false,
  required = false,
  disabled = false,
  className = '',
  selectClassName = '',
  formData,
  helpText
}) => {
  const handleChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    onChange(e.target.value);
  }, [onChange]);

  return (
    <FieldValidator
      name={name}
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      schema={schema}
      validationOptions={validationOptions}
      showValidationIndicator={showValidationIndicator}
      validateOnMount={validateOnMount}
      className={className}
      formData={formData}
    >
      <div className="space-y-1">
        {label && (
          <label 
            htmlFor={name}
            className="block text-sm font-medium text-neutral-700"
          >
            {label}
            {required && <span className="text-red-500 ml-1">*</span>}
          </label>
        )}
        
        <select
          id={name}
          name={name}
          value={value || ''}
          onChange={handleChange}
          onBlur={onBlur}
          disabled={disabled}
          required={required}
          className={`
            w-full px-3 py-2 border border-neutral-300 rounded-md
            focus:ring-primary-500 focus:border-primary-500
            disabled:bg-neutral-50 disabled:text-neutral-500
            ${selectClassName}
          `}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map(option => (
            <option 
              key={option.value} 
              value={option.value}
              disabled={option.disabled}
            >
              {option.label}
            </option>
          ))}
        </select>
        
        {helpText && (
          <p className="text-xs text-neutral-500">{helpText}</p>
        )}
      </div>
    </FieldValidator>
  );
};