import React from 'react';
import { AlertCircle, AlertTriangle, Info, CheckCircle } from 'lucide-react';
import type { ValidationSeverity } from '../../../utils/validationRules';

export interface ValidationMessageProps {
  message: string;
  severity: ValidationSeverity;
  field?: string;
  className?: string;
  showIcon?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const severityConfig = {
  error: {
    icon: AlertCircle,
    bgColor: 'bg-red-50',
    borderColor: 'border-red-200',
    textColor: 'text-red-800',
    iconColor: 'text-red-500'
  },
  warning: {
    icon: AlertTriangle,
    bgColor: 'bg-yellow-50',
    borderColor: 'border-yellow-200',
    textColor: 'text-yellow-800',
    iconColor: 'text-yellow-500'
  },
  info: {
    icon: Info,
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200',
    textColor: 'text-blue-800',
    iconColor: 'text-blue-500'
  },
  success: {
    icon: CheckCircle,
    bgColor: 'bg-green-50',
    borderColor: 'border-green-200',
    textColor: 'text-green-800',
    iconColor: 'text-green-500'
  }
};

const sizeConfig = {
  sm: {
    padding: 'p-2',
    text: 'text-xs',
    iconSize: 'w-3 h-3'
  },
  md: {
    padding: 'p-3',
    text: 'text-sm',
    iconSize: 'w-4 h-4'
  },
  lg: {
    padding: 'p-4',
    text: 'text-base',
    iconSize: 'w-5 h-5'
  }
};

export const ValidationMessage: React.FC<ValidationMessageProps> = ({
  message,
  severity,
  field,
  className = '',
  showIcon = true,
  size = 'sm'
}) => {
  const config = severityConfig[severity];
  const sizeStyles = sizeConfig[size];
  const Icon = config.icon;

  if (!message) return null;

  return (
    <div
      className={`
        ${config.bgColor} ${config.borderColor} ${config.textColor}
        border rounded-md ${sizeStyles.padding} ${sizeStyles.text}
        flex items-start space-x-2 ${className}
      `}
      role="alert"
      aria-live="polite"
      data-testid={`validation-message-${severity}`}
    >
      {showIcon && (
        <Icon 
          className={`${config.iconColor} ${sizeStyles.iconSize} flex-shrink-0 mt-0.5`}
          aria-hidden="true"
        />
      )}
      <span className="flex-1">
        {field && (
          <span className="font-medium">{field}: </span>
        )}
        {message}
      </span>
    </div>
  );
};

// Inline validation message for form fields
export interface InlineValidationProps {
  error?: string;
  warning?: string;
  success?: string;
  className?: string;
}

export const InlineValidation: React.FC<InlineValidationProps> = ({
  error,
  warning,
  success,
  className = ''
}) => {
  if (error) {
    return (
      <ValidationMessage
        message={error}
        severity="error"
        size="sm"
        className={`mt-1 ${className}`}
      />
    );
  }

  if (warning) {
    return (
      <ValidationMessage
        message={warning}
        severity="warning"
        size="sm"
        className={`mt-1 ${className}`}
      />
    );
  }

  if (success) {
    return (
      <ValidationMessage
        message={success}
        severity="success"
        size="sm"
        className={`mt-1 ${className}`}
      />
    );
  }

  return null;
};

// Validation message list for multiple messages
export interface ValidationMessageListProps {
  messages: Array<{
    message: string;
    severity: ValidationSeverity;
    field?: string;
  }>;
  className?: string;
  maxHeight?: string;
}

export const ValidationMessageList: React.FC<ValidationMessageListProps> = ({
  messages,
  className = '',
  maxHeight = 'max-h-48'
}) => {
  if (!messages || messages.length === 0) return null;

  return (
    <div 
      className={`space-y-2 ${maxHeight} overflow-y-auto ${className}`}
      role="alert"
      aria-live="polite"
    >
      {messages.map((msg, index) => (
        <ValidationMessage
          key={`${msg.field}-${index}`}
          message={msg.message}
          severity={msg.severity}
          field={msg.field}
          size="sm"
        />
      ))}
    </div>
  );
};

// Real-time validation indicator
export interface ValidationIndicatorProps {
  isValidating: boolean;
  isValid: boolean;
  hasError: boolean;
  className?: string;
}

export const ValidationIndicator: React.FC<ValidationIndicatorProps> = ({
  isValidating,
  isValid,
  hasError,
  className = ''
}) => {
  if (isValidating) {
    return (
      <div className={`flex items-center space-x-1 ${className}`}>
        <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-500"></div>
        <span className="text-xs text-blue-600">Validating...</span>
      </div>
    );
  }

  if (hasError) {
    return (
      <div className={`flex items-center space-x-1 ${className}`}>
        <AlertCircle className="w-3 h-3 text-red-500" />
        <span className="text-xs text-red-600">Invalid</span>
      </div>
    );
  }

  if (isValid) {
    return (
      <div className={`flex items-center space-x-1 ${className}`}>
        <CheckCircle className="w-3 h-3 text-green-500" />
        <span className="text-xs text-green-600">Valid</span>
      </div>
    );
  }

  return null;
};