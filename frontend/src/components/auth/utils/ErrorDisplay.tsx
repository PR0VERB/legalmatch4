import React from 'react';
import { cn } from '../../../utils';

interface ErrorDisplayProps {
  error?: string | null;
  className?: string;
  variant?: 'inline' | 'banner';
}

/**
 * Error display component for showing validation and API errors
 */
export const ErrorDisplay: React.FC<ErrorDisplayProps> = ({
  error,
  className,
  variant = 'inline'
}) => {
  if (!error) return null;

  const baseClasses = 'text-sm text-red-600 flex items-center';
  
  const variants = {
    inline: 'mt-1',
    banner: 'p-3 bg-red-50 border border-red-200 rounded-md mb-4'
  };

  return (
    <div className={cn(baseClasses, variants[variant], className)} role="alert">
      {variant === 'banner' && (
        <svg
          className="w-4 h-4 mr-2 flex-shrink-0"
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path
            fillRule="evenodd"
            d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
            clipRule="evenodd"
          />
        </svg>
      )}
      <span>{error}</span>
    </div>
  );
};

interface ErrorListProps {
  errors: string[];
  className?: string;
}

/**
 * Component for displaying multiple errors as a list
 */
export const ErrorList: React.FC<ErrorListProps> = ({ errors, className }) => {
  if (!errors || errors.length === 0) return null;

  return (
    <div className={cn('p-3 bg-red-50 border border-red-200 rounded-md mb-4', className)} role="alert">
      <div className="flex">
        <svg
          className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0 text-red-600"
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path
            fillRule="evenodd"
            d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
            clipRule="evenodd"
          />
        </svg>
        <div className="text-sm text-red-600">
          {errors.length === 1 ? (
            <span>{errors[0]}</span>
          ) : (
            <ul className="list-disc list-inside space-y-1">
              {errors.map((error, index) => (
                <li key={index}>{error}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default ErrorDisplay;