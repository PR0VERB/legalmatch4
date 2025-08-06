import React, { useState, useCallback, useEffect } from 'react';
import { WifiOff, RefreshCw, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import { useNetworkStatus } from '../../../hooks/useOfflineSync';
import Button from '../../ui/Button';

export interface NetworkError {
  type: 'timeout' | 'offline' | 'server_error' | 'rate_limit' | 'unknown';
  message: string;
  statusCode?: number;
  retryAfter?: number;
  timestamp: number;
}

export interface NetworkErrorHandlerProps {
  error: NetworkError | null;
  onRetry: () => Promise<void>;
  onDismiss?: () => void;
  maxRetries?: number;
  retryDelay?: number;
  showDetails?: boolean;
  className?: string;
}

export const NetworkErrorHandler: React.FC<NetworkErrorHandlerProps> = ({
  error,
  onRetry,
  onDismiss,
  maxRetries = 3,
  retryDelay = 1000,
  showDetails = false,
  className = ''
}) => {
  const [retryCount, setRetryCount] = useState(0);
  const [isRetrying, setIsRetrying] = useState(false);
  const [retryCountdown, setRetryCountdown] = useState(0);
  const { isOnline } = useNetworkStatus();

  // Auto-retry countdown
  useEffect(() => {
    if (retryCountdown > 0) {
      const timer = setTimeout(() => {
        setRetryCountdown(retryCountdown - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (retryCountdown === 0 && error && retryCount < maxRetries && isOnline) {
      // Auto-retry when countdown reaches 0
      handleRetry();
    }
  }, [retryCountdown, error, retryCount, maxRetries, isOnline]);

  // Start countdown when error occurs
  useEffect(() => {
    if (error && retryCount < maxRetries && isOnline) {
      const delay = getRetryDelay(error.type, retryCount);
      setRetryCountdown(Math.ceil(delay / 1000));
    }
  }, [error, retryCount, maxRetries, isOnline]);

  const getRetryDelay = (errorType: NetworkError['type'], attempt: number): number => {
    const baseDelay = retryDelay;
    const exponentialBackoff = Math.pow(2, attempt) * baseDelay;
    
    switch (errorType) {
      case 'rate_limit':
        return Math.max(exponentialBackoff, 5000); // Minimum 5 seconds for rate limits
      case 'server_error':
        return exponentialBackoff;
      case 'timeout':
        return baseDelay * (attempt + 1);
      default:
        return exponentialBackoff;
    }
  };

  const getErrorIcon = (errorType: NetworkError['type']) => {
    switch (errorType) {
      case 'offline':
        return <WifiOff className="w-6 h-6 text-red-500" />;
      case 'timeout':
        return <Clock className="w-6 h-6 text-yellow-500" />;
      case 'rate_limit':
        return <AlertTriangle className="w-6 h-6 text-orange-500" />;
      default:
        return <AlertTriangle className="w-6 h-6 text-red-500" />;
    }
  };

  const getErrorTitle = (errorType: NetworkError['type']) => {
    switch (errorType) {
      case 'offline':
        return 'No Internet Connection';
      case 'timeout':
        return 'Request Timed Out';
      case 'server_error':
        return 'Server Error';
      case 'rate_limit':
        return 'Too Many Requests';
      default:
        return 'Network Error';
    }
  };

  const getErrorDescription = (error: NetworkError) => {
    switch (error.type) {
      case 'offline':
        return 'Please check your internet connection and try again.';
      case 'timeout':
        return 'The request took too long to complete. This might be due to a slow connection.';
      case 'server_error':
        return 'Our servers are experiencing issues. Please try again in a moment.';
      case 'rate_limit':
        return 'You\'ve made too many requests. Please wait before trying again.';
      default:
        return error.message || 'An unexpected network error occurred.';
    }
  };

  const handleRetry = useCallback(async () => {
    if (isRetrying || retryCount >= maxRetries) return;

    setIsRetrying(true);
    setRetryCount(prev => prev + 1);

    try {
      await onRetry();
      // Success - reset retry count
      setRetryCount(0);
      setRetryCountdown(0);
    } catch (retryError) {
      console.error('Retry failed:', retryError);
    } finally {
      setIsRetrying(false);
    }
  }, [isRetrying, retryCount, maxRetries, onRetry]);

  const handleManualRetry = useCallback(() => {
    setRetryCountdown(0);
    handleRetry();
  }, [handleRetry]);

  const canRetry = retryCount < maxRetries && isOnline;
  const hasExceededRetries = retryCount >= maxRetries;

  if (!error) return null;

  return (
    <div className={`bg-white border border-red-200 rounded-lg p-4 ${className}`}>
      <div className="flex items-start space-x-3">
        <div className="flex-shrink-0">
          {getErrorIcon(error.type)}
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-medium text-neutral-900">
            {getErrorTitle(error.type)}
          </h3>
          
          <p className="text-sm text-neutral-600 mt-1">
            {getErrorDescription(error)}
          </p>

          {/* Error Details */}
          {showDetails && (
            <div className="mt-3 p-3 bg-neutral-50 rounded text-xs">
              <div className="space-y-1">
                <div><strong>Type:</strong> {error.type}</div>
                <div><strong>Time:</strong> {new Date(error.timestamp).toLocaleString()}</div>
                {error.statusCode && (
                  <div><strong>Status:</strong> {error.statusCode}</div>
                )}
                {error.retryAfter && (
                  <div><strong>Retry After:</strong> {error.retryAfter}s</div>
                )}
                <div><strong>Attempts:</strong> {retryCount}/{maxRetries}</div>
              </div>
            </div>
          )}

          {/* Retry Information */}
          {canRetry && (
            <div className="mt-3 text-sm text-neutral-600">
              {retryCountdown > 0 ? (
                <div className="flex items-center space-x-2">
                  <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-600"></div>
                  <span>Retrying in {retryCountdown} second{retryCountdown !== 1 ? 's' : ''}...</span>
                </div>
              ) : isRetrying ? (
                <div className="flex items-center space-x-2">
                  <RefreshCw className="w-3 h-3 animate-spin text-blue-600" />
                  <span>Retrying...</span>
                </div>
              ) : (
                <span>Attempt {retryCount + 1} of {maxRetries}</span>
              )}
            </div>
          )}

          {/* Offline Status */}
          {!isOnline && (
            <div className="mt-3 p-2 bg-yellow-50 border border-yellow-200 rounded text-sm text-yellow-800">
              <div className="flex items-center space-x-2">
                <WifiOff className="w-4 h-4" />
                <span>You're currently offline. Retries will resume when connection is restored.</span>
              </div>
            </div>
          )}

          {/* Max Retries Exceeded */}
          {hasExceededRetries && (
            <div className="mt-3 p-2 bg-red-50 border border-red-200 rounded text-sm text-red-800">
              Maximum retry attempts reached. Please try again later or contact support if the problem persists.
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex-shrink-0 space-y-2">
          {canRetry && !isRetrying && retryCountdown === 0 && (
            <Button
              onClick={handleManualRetry}
              size="sm"
              disabled={!isOnline}
            >
              <RefreshCw className="w-3 h-3 mr-1" />
              Retry
            </Button>
          )}

          {onDismiss && (
            <Button
              onClick={onDismiss}
              variant="outline"
              size="sm"
            >
              Dismiss
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

// Hook for handling network errors
export const useNetworkErrorHandler = (maxRetries: number = 3) => {
  const [networkError, setNetworkError] = useState<NetworkError | null>(null);
  const [retryFunction, setRetryFunction] = useState<(() => Promise<void>) | null>(null);

  const handleNetworkError = useCallback((error: any, retryFn: () => Promise<void>) => {
    const networkError: NetworkError = {
      type: determineErrorType(error),
      message: error.message || 'Network error occurred',
      statusCode: error.status || error.statusCode,
      retryAfter: error.retryAfter,
      timestamp: Date.now()
    };

    setNetworkError(networkError);
    setRetryFunction(() => retryFn);
  }, []);

  const clearError = useCallback(() => {
    setNetworkError(null);
    setRetryFunction(null);
  }, []);

  const retry = useCallback(async () => {
    if (retryFunction) {
      try {
        await retryFunction();
        clearError();
      } catch (error) {
        // Error will be handled by the component
        throw error;
      }
    }
  }, [retryFunction, clearError]);

  return {
    networkError,
    handleNetworkError,
    clearError,
    retry
  };
};

// Utility function to determine error type
const determineErrorType = (error: any): NetworkError['type'] => {
  if (!navigator.onLine) {
    return 'offline';
  }

  if (error.name === 'TimeoutError' || error.code === 'TIMEOUT') {
    return 'timeout';
  }

  if (error.status === 429 || error.statusCode === 429) {
    return 'rate_limit';
  }

  if (error.status >= 500 || error.statusCode >= 500) {
    return 'server_error';
  }

  return 'unknown';
};

// Network error context for global error handling
interface NetworkErrorContextValue {
  handleError: (error: any, retryFn: () => Promise<void>) => void;
  clearError: () => void;
  currentError: NetworkError | null;
}

const NetworkErrorContext = React.createContext<NetworkErrorContextValue | null>(null);

export const NetworkErrorProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { networkError, handleNetworkError, clearError, retry } = useNetworkErrorHandler();

  const contextValue: NetworkErrorContextValue = {
    handleError: handleNetworkError,
    clearError,
    currentError: networkError
  };

  return (
    <NetworkErrorContext.Provider value={contextValue}>
      {children}
      {networkError && (
        <div className="fixed bottom-4 right-4 max-w-md z-50">
          <NetworkErrorHandler
            error={networkError}
            onRetry={retry}
            onDismiss={clearError}
            showDetails={false}
          />
        </div>
      )}
    </NetworkErrorContext.Provider>
  );
};

export const useNetworkErrorContext = () => {
  const context = React.useContext(NetworkErrorContext);
  if (!context) {
    throw new Error('useNetworkErrorContext must be used within a NetworkErrorProvider');
  }
  return context;
};

// Higher-order component for automatic network error handling
export const withNetworkErrorHandling = <P extends object>(
  Component: React.ComponentType<P>
) => {
  const WrappedComponent = (props: P) => {
    const { handleError } = useNetworkErrorContext();

    // Wrap component with error handling
    const enhancedProps = {
      ...props,
      onNetworkError: handleError
    } as P;

    return <Component {...enhancedProps} />;
  };

  WrappedComponent.displayName = `withNetworkErrorHandling(${Component.displayName || Component.name})`;
  
  return WrappedComponent;
};