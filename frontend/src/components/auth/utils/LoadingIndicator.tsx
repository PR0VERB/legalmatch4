import React from 'react';
import { cn } from '../../../utils';

interface LoadingIndicatorProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  text?: string;
  variant?: 'spinner' | 'dots' | 'pulse';
}

/**
 * Loading indicator component with multiple variants
 */
export const LoadingIndicator: React.FC<LoadingIndicatorProps> = ({
  size = 'md',
  className,
  text,
  variant = 'spinner'
}) => {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8'
  };

  const textSizes = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg'
  };

  if (variant === 'spinner') {
    return (
      <div className={cn('flex items-center justify-center', className)}>
        <svg
          className={cn('animate-spin text-primary-500', sizes[size])}
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
        {text && (
          <span className={cn('ml-2 text-neutral-600', textSizes[size])}>
            {text}
          </span>
        )}
      </div>
    );
  }

  if (variant === 'dots') {
    return (
      <div className={cn('flex items-center justify-center space-x-1', className)}>
        <div className={cn('bg-primary-500 rounded-full animate-bounce', sizes[size])} style={{ animationDelay: '0ms' }} />
        <div className={cn('bg-primary-500 rounded-full animate-bounce', sizes[size])} style={{ animationDelay: '150ms' }} />
        <div className={cn('bg-primary-500 rounded-full animate-bounce', sizes[size])} style={{ animationDelay: '300ms' }} />
        {text && (
          <span className={cn('ml-2 text-neutral-600', textSizes[size])}>
            {text}
          </span>
        )}
      </div>
    );
  }

  if (variant === 'pulse') {
    return (
      <div className={cn('flex items-center justify-center', className)}>
        <div className={cn('bg-primary-500 rounded-full animate-pulse', sizes[size])} />
        {text && (
          <span className={cn('ml-2 text-neutral-600', textSizes[size])}>
            {text}
          </span>
        )}
      </div>
    );
  }

  return null;
};

interface LoadingOverlayProps {
  isLoading: boolean;
  text?: string;
  className?: string;
}

/**
 * Full overlay loading component
 */
export const LoadingOverlay: React.FC<LoadingOverlayProps> = ({
  isLoading,
  text = 'Loading...',
  className
}) => {
  if (!isLoading) return null;

  return (
    <div className={cn(
      'absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center z-50',
      className
    )}>
      <div className="text-center">
        <LoadingIndicator size="lg" />
        <p className="mt-2 text-neutral-600">{text}</p>
      </div>
    </div>
  );
};

interface ButtonLoadingProps {
  isLoading: boolean;
  children: React.ReactNode;
  loadingText?: string;
}

/**
 * Button with integrated loading state
 */
export const ButtonLoading: React.FC<ButtonLoadingProps> = ({
  isLoading,
  children,
  loadingText = 'Loading...'
}) => {
  if (isLoading) {
    return (
      <>
        <LoadingIndicator size="sm" />
        <span className="ml-2">{loadingText}</span>
      </>
    );
  }

  return <>{children}</>;
};

export default LoadingIndicator;