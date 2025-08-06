import React, { useState, useCallback, useEffect, useRef } from 'react';
import { RefreshCw, Clock, AlertTriangle, CheckCircle, X } from 'lucide-react';
import Button from '../../ui/Button';

export interface RetryConfig {
  maxAttempts: number;
  baseDelay: number;
  maxDelay: number;
  backoffMultiplier: number;
  jitter: boolean;
  retryCondition?: (error: any, attempt: number) => boolean;
}

export interface RetryState {
  isRetrying: boolean;
  attempt: number;
  nextRetryIn: number;
  lastError: Error | null;
  hasExceededMaxAttempts: boolean;
}

export interface RetryMechanismProps {
  onRetry: () => Promise<void>;
  config?: Partial<RetryConfig>;
  error?: Error | null;
  disabled?: boolean;
  showProgress?: boolean;
  showCountdown?: boolean;
  className?: string;
  onMaxAttemptsReached?: () => void;
  onRetrySuccess?: () => void;
  onRetryFailed?: (error: Error, attempt: number) => void;
}

const DEFAULT_CONFIG: RetryConfig = {
  maxAttempts: 3,
  baseDelay: 1000,
  maxDelay: 30000,
  backoffMultiplier: 2,
  jitter: true,
  retryCondition: (error, attempt) => attempt < 3
};

export const RetryMechanism: React.FC<RetryMechanismProps> = ({
  onRetry,
  config = {},
  error,
  disabled = false,
  showProgress = true,
  showCountdown = true,
  className = '',
  onMaxAttemptsReached,
  onRetrySuccess,
  onRetryFailed
}) => {
  const finalConfig = { ...DEFAULT_CONFIG, ...config };
  const [retryState, setRetryState] = useState<RetryState>({
    isRetrying: false,
    attempt: 0,
    nextRetryIn: 0,
    lastError: null,
    hasExceededMaxAttempts: false
  });

  const countdownRef = useRef<NodeJS.Timeout>();
  const retryTimeoutRef = useRef<NodeJS.Timeout>();

  // Calculate delay with exponential backoff and jitter
  const calculateDelay = useCallback((attempt: number): number => {
    let delay = finalConfig.baseDelay * Math.pow(finalConfig.backoffMultiplier, attempt);
    
    // Apply maximum delay limit
    delay = Math.min(delay, finalConfig.maxDelay);
    
    // Add jitter to prevent thundering herd
    if (finalConfig.jitter) {
      delay = delay * (0.5 + Math.random() * 0.5);
    }
    
    return Math.floor(delay);
  }, [finalConfig]);

  // Start countdown timer
  const startCountdown = useCallback((delayMs: number) => {
    setRetryState(prev => ({ ...prev, nextRetryIn: Math.ceil(delayMs / 1000) }));
    
    countdownRef.current = setInterval(() => {
      setRetryState(prev => {
        const newCountdown = prev.nextRetryIn - 1;
        if (newCountdown <= 0) {
          if (countdownRef.current) {
            clearInterval(countdownRef.current);
          }
          return { ...prev, nextRetryIn: 0 };
        }
        return { ...prev, nextRetryIn: newCountdown };
      });
    }, 1000);
  }, []);

  // Execute retry with delay
  const executeRetry = useCallback(async (attempt: number) => {
    const delay = calculateDelay(attempt);
    
    if (delay > 0) {
      startCountdown(delay);
      
      retryTimeoutRef.current = setTimeout(async () => {
        setRetryState(prev => ({ ...prev, isRetrying: true, nextRetryIn: 0 }));
        
        try {
          await onRetry();
          setRetryState(prev => ({ 
            ...prev, 
            isRetrying: false, 
            lastError: null,
            attempt: 0 
          }));
          onRetrySuccess?.();
        } catch (retryError) {
          const newAttempt = attempt + 1;
          const hasExceeded = newAttempt >= finalConfig.maxAttempts;
          
          setRetryState(prev => ({
            ...prev,
            isRetrying: false,
            attempt: newAttempt,
            lastError: retryError as Error,
            hasExceededMaxAttempts: hasExceeded
          }));
          
          onRetryFailed?.(retryError as Error, newAttempt);
          
          if (hasExceeded) {
            onMaxAttemptsReached?.();
          } else if (finalConfig.retryCondition?.(retryError, newAttempt) !== false) {
            // Continue retrying if condition allows
            executeRetry(newAttempt);
          }
        }
      }, delay);
    } else {
      // Immediate retry
      setRetryState(prev => ({ ...prev, isRetrying: true }));
      
      try {
        await onRetry();
        setRetryState(prev => ({ 
          ...prev, 
          isRetrying: false, 
          lastError: null,
          attempt: 0 
        }));
        onRetrySuccess?.();
      } catch (retryError) {
        const newAttempt = attempt + 1;
        const hasExceeded = newAttempt >= finalConfig.maxAttempts;
        
        setRetryState(prev => ({
          ...prev,
          isRetrying: false,
          attempt: newAttempt,
          lastError: retryError as Error,
          hasExceededMaxAttempts: hasExceeded
        }));
        
        onRetryFailed?.(retryError as Error, newAttempt);
        
        if (hasExceeded) {
          onMaxAttemptsReached?.();
        }
      }
    }
  }, [calculateDelay, startCountdown, onRetry, finalConfig, onRetrySuccess, onRetryFailed, onMaxAttemptsReached]);

  // Manual retry trigger
  const handleManualRetry = useCallback(() => {
    if (disabled || retryState.isRetrying || retryState.hasExceededMaxAttempts) {
      return;
    }
    
    executeRetry(retryState.attempt);
  }, [disabled, retryState.isRetrying, retryState.hasExceededMaxAttempts, retryState.attempt, executeRetry]);

  // Auto-retry when error occurs
  useEffect(() => {
    if (error && !retryState.isRetrying && !retryState.hasExceededMaxAttempts && !disabled) {
      setRetryState(prev => ({ ...prev, lastError: error }));
      executeRetry(0);
    }
  }, [error, retryState.isRetrying, retryState.hasExceededMaxAttempts, disabled, executeRetry]);

  // Cleanup timers
  useEffect(() => {
    return () => {
      if (countdownRef.current) {
        clearInterval(countdownRef.current);
      }
      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current);
      }
    };
  }, []);

  // Reset state when error is cleared
  useEffect(() => {
    if (!error && retryState.lastError) {
      setRetryState({
        isRetrying: false,
        attempt: 0,
        nextRetryIn: 0,
        lastError: null,
        hasExceededMaxAttempts: false
      });
    }
  }, [error, retryState.lastError]);

  const canRetry = !disabled && !retryState.hasExceededMaxAttempts && !retryState.isRetrying;
  const progressPercentage = (retryState.attempt / finalConfig.maxAttempts) * 100;

  return (
    <div className={`space-y-3 ${className}`}>
      {/* Retry Status */}
      {(retryState.isRetrying || retryState.nextRetryIn > 0 || retryState.hasExceededMaxAttempts) && (
        <div className="bg-white border border-neutral-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {retryState.isRetrying ? (
                <>
                  <RefreshCw className="w-5 h-5 text-blue-500 animate-spin" />
                  <div>
                    <div className="text-sm font-medium text-neutral-900">Retrying...</div>
                    <div className="text-xs text-neutral-500">
                      Attempt {retryState.attempt + 1} of {finalConfig.maxAttempts}
                    </div>
                  </div>
                </>
              ) : retryState.nextRetryIn > 0 ? (
                <>
                  <Clock className="w-5 h-5 text-yellow-500" />
                  <div>
                    <div className="text-sm font-medium text-neutral-900">
                      Retrying in {retryState.nextRetryIn} second{retryState.nextRetryIn !== 1 ? 's' : ''}
                    </div>
                    <div className="text-xs text-neutral-500">
                      Attempt {retryState.attempt + 1} of {finalConfig.maxAttempts}
                    </div>
                  </div>
                </>
              ) : retryState.hasExceededMaxAttempts ? (
                <>
                  <AlertTriangle className="w-5 h-5 text-red-500" />
                  <div>
                    <div className="text-sm font-medium text-neutral-900">Max attempts reached</div>
                    <div className="text-xs text-neutral-500">
                      Failed after {finalConfig.maxAttempts} attempts
                    </div>
                  </div>
                </>
              ) : null}
            </div>

            {/* Manual retry button */}
            {canRetry && retryState.nextRetryIn === 0 && (
              <Button
                onClick={handleManualRetry}
                size="sm"
                variant="outline"
              >
                <RefreshCw className="w-3 h-3 mr-1" />
                Retry Now
              </Button>
            )}
          </div>

          {/* Progress Bar */}
          {showProgress && retryState.attempt > 0 && (
            <div className="mt-3">
              <div className="flex justify-between text-xs text-neutral-500 mb-1">
                <span>Retry Progress</span>
                <span>{retryState.attempt}/{finalConfig.maxAttempts}</span>
              </div>
              <div className="w-full bg-neutral-200 rounded-full h-1.5">
                <div 
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    retryState.hasExceededMaxAttempts ? 'bg-red-500' : 'bg-blue-500'
                  }`}
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
            </div>
          )}

          {/* Countdown Progress */}
          {showCountdown && retryState.nextRetryIn > 0 && (
            <div className="mt-3">
              <div className="w-full bg-neutral-200 rounded-full h-1">
                <div 
                  className="bg-yellow-500 h-1 rounded-full transition-all duration-1000 ease-linear"
                  style={{ 
                    width: `${100 - (retryState.nextRetryIn / Math.ceil(calculateDelay(retryState.attempt) / 1000)) * 100}%` 
                  }}
                />
              </div>
            </div>
          )}

          {/* Error Details */}
          {retryState.lastError && (
            <div className="mt-3 p-2 bg-red-50 border border-red-200 rounded text-xs text-red-700">
              <strong>Last Error:</strong> {retryState.lastError.message}
            </div>
          )}
        </div>
      )}

      {/* Manual Retry Button (when not auto-retrying) */}
      {error && !retryState.isRetrying && !retryState.hasExceededMaxAttempts && retryState.nextRetryIn === 0 && (
        <Button
          onClick={handleManualRetry}
          disabled={disabled}
          className="w-full"
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Retry ({retryState.attempt + 1}/{finalConfig.maxAttempts})
        </Button>
      )}
    </div>
  );
};

// Hook for retry functionality
export const useRetry = (config: Partial<RetryConfig> = {}) => {
  const finalConfig = { ...DEFAULT_CONFIG, ...config };
  const [retryState, setRetryState] = useState<RetryState>({
    isRetrying: false,
    attempt: 0,
    nextRetryIn: 0,
    lastError: null,
    hasExceededMaxAttempts: false
  });

  const retry = useCallback(async (operation: () => Promise<void>) => {
    const executeWithRetry = async (attempt: number): Promise<void> => {
      setRetryState(prev => ({ ...prev, isRetrying: true, attempt }));

      try {
        await operation();
        setRetryState(prev => ({ 
          ...prev, 
          isRetrying: false, 
          lastError: null,
          attempt: 0,
          hasExceededMaxAttempts: false
        }));
      } catch (error) {
        const newAttempt = attempt + 1;
        const hasExceeded = newAttempt >= finalConfig.maxAttempts;
        
        setRetryState(prev => ({
          ...prev,
          isRetrying: false,
          attempt: newAttempt,
          lastError: error as Error,
          hasExceededMaxAttempts: hasExceeded
        }));

        if (!hasExceeded && finalConfig.retryCondition?.(error, newAttempt) !== false) {
          const delay = finalConfig.baseDelay * Math.pow(finalConfig.backoffMultiplier, attempt);
          const finalDelay = Math.min(delay, finalConfig.maxDelay);
          
          setTimeout(() => {
            executeWithRetry(newAttempt);
          }, finalDelay);
        } else {
          throw error;
        }
      }
    };

    return executeWithRetry(0);
  }, [finalConfig]);

  const reset = useCallback(() => {
    setRetryState({
      isRetrying: false,
      attempt: 0,
      nextRetryIn: 0,
      lastError: null,
      hasExceededMaxAttempts: false
    });
  }, []);

  return {
    retry,
    reset,
    retryState,
    isRetrying: retryState.isRetrying,
    hasExceededMaxAttempts: retryState.hasExceededMaxAttempts,
    lastError: retryState.lastError,
    attempt: retryState.attempt
  };
};

// Retry wrapper component
export interface RetryWrapperProps {
  children: (retry: (operation: () => Promise<void>) => Promise<void>, retryState: RetryState) => React.ReactNode;
  config?: Partial<RetryConfig>;
  onMaxAttemptsReached?: () => void;
  onRetrySuccess?: () => void;
}

export const RetryWrapper: React.FC<RetryWrapperProps> = ({
  children,
  config,
  onMaxAttemptsReached,
  onRetrySuccess
}) => {
  const { retry, retryState } = useRetry(config);

  useEffect(() => {
    if (retryState.hasExceededMaxAttempts) {
      onMaxAttemptsReached?.();
    }
  }, [retryState.hasExceededMaxAttempts, onMaxAttemptsReached]);

  useEffect(() => {
    if (!retryState.isRetrying && retryState.attempt > 0 && !retryState.lastError) {
      onRetrySuccess?.();
    }
  }, [retryState.isRetrying, retryState.attempt, retryState.lastError, onRetrySuccess]);

  return <>{children(retry, retryState)}</>;
};

// Exponential backoff utility
export const exponentialBackoff = (
  attempt: number,
  baseDelay: number = 1000,
  maxDelay: number = 30000,
  multiplier: number = 2,
  jitter: boolean = true
): number => {
  let delay = baseDelay * Math.pow(multiplier, attempt);
  delay = Math.min(delay, maxDelay);
  
  if (jitter) {
    delay = delay * (0.5 + Math.random() * 0.5);
  }
  
  return Math.floor(delay);
};