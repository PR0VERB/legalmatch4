import React, { useState, useCallback } from 'react';
import { ChevronDown, ChevronUp, AlertCircle, AlertTriangle, Info, CheckCircle } from 'lucide-react';
import { ValidationMessageList } from './ValidationMessage';
import type { ValidationMessage } from '../../../utils/validationRules';

export interface ValidationSummaryProps {
  errors: Record<string, string>;
  warnings?: Record<string, string>;
  messages?: ValidationMessage[];
  title?: string;
  className?: string;
  collapsible?: boolean;
  defaultExpanded?: boolean;
  showCounts?: boolean;
  groupByField?: boolean;
  maxHeight?: string;
}

export const ValidationSummary: React.FC<ValidationSummaryProps> = ({
  errors,
  warnings = {},
  messages = [],
  title,
  className = '',
  collapsible = false,
  defaultExpanded = true,
  showCounts = true,
  groupByField = false,
  maxHeight = 'max-h-64'
}) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  const errorCount = Object.keys(errors).length;
  const warningCount = Object.keys(warnings).length;
  const totalIssues = errorCount + warningCount + messages.length;

  // Convert errors and warnings to ValidationMessage format
  const errorMessages: ValidationMessage[] = Object.entries(errors).map(([field, message]) => ({
    field,
    message,
    severity: 'error'
  }));

  const warningMessages: ValidationMessage[] = Object.entries(warnings).map(([field, message]) => ({
    field,
    message,
    severity: 'warning'
  }));

  const allMessages = [...errorMessages, ...warningMessages, ...messages];

  // Group messages by field if requested
  const groupedMessages = groupByField 
    ? allMessages.reduce((groups, msg) => {
        const field = msg.field || 'general';
        if (!groups[field]) groups[field] = [];
        groups[field].push(msg);
        return groups;
      }, {} as Record<string, ValidationMessage[]>)
    : null;

  const toggleExpanded = useCallback(() => {
    setIsExpanded(!isExpanded);
  }, [isExpanded]);

  if (totalIssues === 0) {
    return (
      <div className={`bg-green-50 border border-green-200 rounded-lg p-4 ${className}`}>
        <div className="flex items-center space-x-2">
          <CheckCircle className="w-5 h-5 text-green-500" />
          <span className="text-sm font-medium text-green-800">
            All validations passed
          </span>
        </div>
      </div>
    );
  }

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'error': return AlertCircle;
      case 'warning': return AlertTriangle;
      case 'info': return Info;
      default: return AlertCircle;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'error': return 'text-red-600';
      case 'warning': return 'text-yellow-600';
      case 'info': return 'text-blue-600';
      default: return 'text-red-600';
    }
  };

  const getBackgroundColor = () => {
    if (errorCount > 0) return 'bg-red-50 border-red-200';
    if (warningCount > 0) return 'bg-yellow-50 border-yellow-200';
    return 'bg-blue-50 border-blue-200';
  };

  const getHeaderColor = () => {
    if (errorCount > 0) return 'text-red-800';
    if (warningCount > 0) return 'text-yellow-800';
    return 'text-blue-800';
  };

  const defaultTitle = errorCount > 0 
    ? 'Please fix the following issues:'
    : 'Please review the following:';

  return (
    <div className={`${getBackgroundColor()} border rounded-lg p-4 ${className}`}>
      <div 
        className={`flex items-center justify-between ${collapsible ? 'cursor-pointer' : ''}`}
        onClick={collapsible ? toggleExpanded : undefined}
      >
        <div className="flex items-center space-x-2">
          {errorCount > 0 && <AlertCircle className="w-5 h-5 text-red-500" />}
          {errorCount === 0 && warningCount > 0 && <AlertTriangle className="w-5 h-5 text-yellow-500" />}
          
          <h4 className={`text-sm font-medium ${getHeaderColor()}`}>
            {title || defaultTitle}
          </h4>
          
          {showCounts && (
            <div className="flex items-center space-x-2 text-xs">
              {errorCount > 0 && (
                <span className="bg-red-100 text-red-800 px-2 py-1 rounded-full">
                  {errorCount} error{errorCount !== 1 ? 's' : ''}
                </span>
              )}
              {warningCount > 0 && (
                <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full">
                  {warningCount} warning{warningCount !== 1 ? 's' : ''}
                </span>
              )}
            </div>
          )}
        </div>

        {collapsible && (
          <button
            type="button"
            className={`${getHeaderColor()} hover:opacity-70`}
            aria-label={isExpanded ? 'Collapse' : 'Expand'}
          >
            {isExpanded ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>
        )}
      </div>

      {(!collapsible || isExpanded) && (
        <div className="mt-3">
          {groupByField && groupedMessages ? (
            <div className="space-y-4">
              {Object.entries(groupedMessages).map(([field, fieldMessages]) => (
                <div key={field} className="space-y-2">
                  <h5 className={`text-xs font-medium uppercase tracking-wide ${getHeaderColor()}`}>
                    {field === 'general' ? 'General Issues' : field.replace(/_/g, ' ')}
                  </h5>
                  <ValidationMessageList 
                    messages={fieldMessages}
                    maxHeight={maxHeight}
                  />
                </div>
              ))}
            </div>
          ) : (
            <ValidationMessageList 
              messages={allMessages}
              maxHeight={maxHeight}
            />
          )}
        </div>
      )}
    </div>
  );
};

// Compact validation summary for inline display
export interface CompactValidationSummaryProps {
  errorCount: number;
  warningCount: number;
  className?: string;
  onClick?: () => void;
}

export const CompactValidationSummary: React.FC<CompactValidationSummaryProps> = ({
  errorCount,
  warningCount,
  className = '',
  onClick
}) => {
  if (errorCount === 0 && warningCount === 0) {
    return (
      <div className={`flex items-center space-x-1 text-green-600 ${className}`}>
        <CheckCircle className="w-4 h-4" />
        <span className="text-sm">Valid</span>
      </div>
    );
  }

  const hasErrors = errorCount > 0;
  const color = hasErrors ? 'text-red-600' : 'text-yellow-600';
  const Icon = hasErrors ? AlertCircle : AlertTriangle;

  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center space-x-1 ${color} hover:opacity-70 ${className}`}
    >
      <Icon className="w-4 h-4" />
      <span className="text-sm">
        {errorCount > 0 && `${errorCount} error${errorCount !== 1 ? 's' : ''}`}
        {errorCount > 0 && warningCount > 0 && ', '}
        {warningCount > 0 && `${warningCount} warning${warningCount !== 1 ? 's' : ''}`}
      </span>
    </button>
  );
};

// Step-specific validation summary
export interface StepValidationSummaryProps {
  stepNumber: number;
  stepTitle: string;
  errors: Record<string, string>;
  warnings?: Record<string, string>;
  isComplete: boolean;
  className?: string;
}

export const StepValidationSummary: React.FC<StepValidationSummaryProps> = ({
  stepNumber,
  stepTitle,
  errors,
  warnings = {},
  isComplete,
  className = ''
}) => {
  const errorCount = Object.keys(errors).length;
  const warningCount = Object.keys(warnings).length;
  const hasIssues = errorCount > 0 || warningCount > 0;

  const getStatusIcon = () => {
    if (isComplete && !hasIssues) {
      return <CheckCircle className="w-5 h-5 text-green-500" />;
    }
    if (errorCount > 0) {
      return <AlertCircle className="w-5 h-5 text-red-500" />;
    }
    if (warningCount > 0) {
      return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
    }
    return <div className="w-5 h-5 rounded-full border-2 border-neutral-300" />;
  };

  const getStatusText = () => {
    if (isComplete && !hasIssues) return 'Complete';
    if (errorCount > 0) return 'Needs attention';
    if (warningCount > 0) return 'Review recommended';
    return 'Pending';
  };

  return (
    <div className={`flex items-center justify-between p-3 border rounded-lg ${className}`}>
      <div className="flex items-center space-x-3">
        <div className="flex items-center justify-center w-8 h-8 bg-neutral-100 rounded-full text-sm font-medium">
          {stepNumber}
        </div>
        <div>
          <h4 className="text-sm font-medium text-neutral-900">{stepTitle}</h4>
          <p className="text-xs text-neutral-500">{getStatusText()}</p>
        </div>
      </div>

      <div className="flex items-center space-x-2">
        {hasIssues && (
          <CompactValidationSummary
            errorCount={errorCount}
            warningCount={warningCount}
          />
        )}
        {getStatusIcon()}
      </div>
    </div>
  );
};

// Progress validation summary
export interface ProgressValidationSummaryProps {
  steps: Array<{
    number: number;
    title: string;
    errors: Record<string, string>;
    warnings?: Record<string, string>;
    isComplete: boolean;
  }>;
  className?: string;
}

export const ProgressValidationSummary: React.FC<ProgressValidationSummaryProps> = ({
  steps,
  className = ''
}) => {
  const totalSteps = steps.length;
  const completedSteps = steps.filter(step => step.isComplete && Object.keys(step.errors).length === 0).length;
  const stepsWithErrors = steps.filter(step => Object.keys(step.errors).length > 0).length;
  const stepsWithWarnings = steps.filter(step => Object.keys(step.warnings || {}).length > 0).length;

  return (
    <div className={`space-y-4 ${className}`}>
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium text-neutral-900">Validation Progress</h3>
        <div className="text-sm text-neutral-600">
          {completedSteps} of {totalSteps} steps complete
        </div>
      </div>

      <div className="w-full bg-neutral-200 rounded-full h-2">
        <div 
          className="bg-primary-600 h-2 rounded-full transition-all duration-300"
          style={{ width: `${(completedSteps / totalSteps) * 100}%` }}
        />
      </div>

      {(stepsWithErrors > 0 || stepsWithWarnings > 0) && (
        <div className="flex items-center space-x-4 text-sm">
          {stepsWithErrors > 0 && (
            <div className="flex items-center space-x-1 text-red-600">
              <AlertCircle className="w-4 h-4" />
              <span>{stepsWithErrors} step{stepsWithErrors !== 1 ? 's' : ''} with errors</span>
            </div>
          )}
          {stepsWithWarnings > 0 && (
            <div className="flex items-center space-x-1 text-yellow-600">
              <AlertTriangle className="w-4 h-4" />
              <span>{stepsWithWarnings} step{stepsWithWarnings !== 1 ? 's' : ''} with warnings</span>
            </div>
          )}
        </div>
      )}

      <div className="space-y-2">
        {steps.map(step => (
          <StepValidationSummary
            key={step.number}
            stepNumber={step.number}
            stepTitle={step.title}
            errors={step.errors}
            warnings={step.warnings}
            isComplete={step.isComplete}
          />
        ))}
      </div>
    </div>
  );
};