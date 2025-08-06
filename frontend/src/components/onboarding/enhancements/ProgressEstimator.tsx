import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Clock, CheckCircle, Circle, AlertCircle, TrendingUp } from 'lucide-react';

export interface StepEstimate {
  stepNumber: number;
  title: string;
  estimatedMinutes: number;
  actualMinutes?: number;
  isCompleted: boolean;
  isOptional?: boolean;
  complexity: 'easy' | 'medium' | 'hard';
  dependencies?: number[];
}

export interface ProgressEstimatorProps {
  steps: StepEstimate[];
  currentStep: number;
  onStepTimeUpdate?: (stepNumber: number, timeSpent: number) => void;
  className?: string;
  showDetailedView?: boolean;
  showTimeRemaining?: boolean;
  showEfficiencyMetrics?: boolean;
}

export const ProgressEstimator: React.FC<ProgressEstimatorProps> = ({
  steps,
  currentStep,
  onStepTimeUpdate,
  className = '',
  showDetailedView = true,
  showTimeRemaining = true,
  showEfficiencyMetrics = false
}) => {
  const [stepStartTimes, setStepStartTimes] = useState<Record<number, number>>({});
  const [stepDurations, setStepDurations] = useState<Record<number, number>>({});

  // Track time for current step
  useEffect(() => {
    const startTime = Date.now();
    setStepStartTimes(prev => ({ ...prev, [currentStep]: startTime }));

    return () => {
      const endTime = Date.now();
      const duration = Math.round((endTime - startTime) / 1000 / 60); // minutes
      
      setStepDurations(prev => {
        const newDurations = { ...prev, [currentStep]: duration };
        onStepTimeUpdate?.(currentStep, duration);
        return newDurations;
      });
    };
  }, [currentStep, onStepTimeUpdate]);

  // Calculate progress metrics
  const metrics = useMemo(() => {
    const completedSteps = steps.filter(step => step.isCompleted);
    const remainingSteps = steps.filter(step => !step.isCompleted);
    
    const totalEstimatedTime = steps.reduce((sum, step) => sum + step.estimatedMinutes, 0);
    const completedEstimatedTime = completedSteps.reduce((sum, step) => sum + step.estimatedMinutes, 0);
    const remainingEstimatedTime = remainingSteps.reduce((sum, step) => sum + step.estimatedMinutes, 0);
    
    const actualTimeSpent = completedSteps.reduce((sum, step) => {
      return sum + (step.actualMinutes || stepDurations[step.stepNumber] || 0);
    }, 0);
    
    const currentStepElapsed = stepStartTimes[currentStep] 
      ? Math.round((Date.now() - stepStartTimes[currentStep]) / 1000 / 60)
      : 0;
    
    const totalActualTime = actualTimeSpent + currentStepElapsed;
    
    // Calculate efficiency (actual vs estimated for completed steps)
    const efficiency = completedSteps.length > 0 
      ? completedEstimatedTime / Math.max(actualTimeSpent, 1)
      : 1;
    
    // Estimate remaining time based on efficiency
    const adjustedRemainingTime = Math.round(remainingEstimatedTime / efficiency);
    
    const progressPercentage = (completedSteps.length / steps.length) * 100;
    const timeProgressPercentage = totalEstimatedTime > 0 
      ? (totalActualTime / totalEstimatedTime) * 100 
      : 0;

    return {
      totalSteps: steps.length,
      completedSteps: completedSteps.length,
      remainingSteps: remainingSteps.length,
      progressPercentage,
      timeProgressPercentage,
      totalEstimatedTime,
      actualTimeSpent,
      currentStepElapsed,
      totalActualTime,
      remainingEstimatedTime,
      adjustedRemainingTime,
      efficiency,
      isAheadOfSchedule: efficiency > 1,
      isBehindSchedule: efficiency < 0.8
    };
  }, [steps, stepDurations, stepStartTimes, currentStep]);

  const formatTime = useCallback((minutes: number) => {
    if (minutes < 60) {
      return `${minutes}m`;
    }
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  }, []);

  const getStepStatus = useCallback((step: StepEstimate) => {
    if (step.isCompleted) return 'completed';
    if (step.stepNumber === currentStep) return 'current';
    if (step.stepNumber < currentStep) return 'skipped';
    return 'pending';
  }, [currentStep]);

  const getComplexityColor = useCallback((complexity: StepEstimate['complexity']) => {
    switch (complexity) {
      case 'easy': return 'text-green-600';
      case 'medium': return 'text-yellow-600';
      case 'hard': return 'text-red-600';
      default: return 'text-neutral-600';
    }
  }, []);

  const getEfficiencyColor = useCallback((efficiency: number) => {
    if (efficiency > 1.2) return 'text-green-600';
    if (efficiency > 0.8) return 'text-blue-600';
    if (efficiency > 0.6) return 'text-yellow-600';
    return 'text-red-600';
  }, []);

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Overview Card */}
      <div className="bg-white border border-neutral-200 rounded-lg p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-medium text-neutral-900">Progress Overview</h3>
          <div className="flex items-center space-x-2 text-sm text-neutral-600">
            <Clock className="w-4 h-4" />
            <span>{formatTime(metrics.totalActualTime)} elapsed</span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm text-neutral-600">
            <span>Steps: {metrics.completedSteps} of {metrics.totalSteps}</span>
            <span>{Math.round(metrics.progressPercentage)}% complete</span>
          </div>
          <div className="w-full bg-neutral-200 rounded-full h-2">
            <div 
              className="bg-primary-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${metrics.progressPercentage}%` }}
            />
          </div>
        </div>

        {/* Time Estimates */}
        {showTimeRemaining && (
          <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-neutral-600">Estimated Total:</span>
              <div className="font-medium">{formatTime(metrics.totalEstimatedTime)}</div>
            </div>
            <div>
              <span className="text-neutral-600">Time Remaining:</span>
              <div className={`font-medium ${
                metrics.isAheadOfSchedule ? 'text-green-600' : 
                metrics.isBehindSchedule ? 'text-red-600' : 'text-neutral-900'
              }`}>
                {formatTime(metrics.adjustedRemainingTime)}
              </div>
            </div>
          </div>
        )}

        {/* Efficiency Metrics */}
        {showEfficiencyMetrics && metrics.completedSteps > 0 && (
          <div className="mt-4 p-3 bg-neutral-50 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-sm text-neutral-600">Efficiency:</span>
              <div className="flex items-center space-x-2">
                <TrendingUp className={`w-4 h-4 ${getEfficiencyColor(metrics.efficiency)}`} />
                <span className={`text-sm font-medium ${getEfficiencyColor(metrics.efficiency)}`}>
                  {(metrics.efficiency * 100).toFixed(0)}%
                </span>
              </div>
            </div>
            <div className="text-xs text-neutral-500 mt-1">
              {metrics.isAheadOfSchedule && 'You\'re ahead of schedule! 🎉'}
              {metrics.isBehindSchedule && 'Taking a bit longer than expected'}
              {!metrics.isAheadOfSchedule && !metrics.isBehindSchedule && 'Right on track'}
            </div>
          </div>
        )}
      </div>

      {/* Detailed Step View */}
      {showDetailedView && (
        <div className="bg-white border border-neutral-200 rounded-lg p-4">
          <h4 className="text-md font-medium text-neutral-900 mb-3">Step Details</h4>
          <div className="space-y-3">
            {steps.map(step => {
              const status = getStepStatus(step);
              const actualTime = step.actualMinutes || stepDurations[step.stepNumber];
              const isCurrentStep = step.stepNumber === currentStep;
              const currentElapsed = isCurrentStep ? metrics.currentStepElapsed : 0;

              return (
                <div
                  key={step.stepNumber}
                  className={`
                    flex items-center justify-between p-3 rounded-lg border
                    ${status === 'completed' ? 'bg-green-50 border-green-200' : ''}
                    ${status === 'current' ? 'bg-blue-50 border-blue-200' : ''}
                    ${status === 'pending' ? 'bg-neutral-50 border-neutral-200' : ''}
                    ${status === 'skipped' ? 'bg-yellow-50 border-yellow-200' : ''}
                  `}
                >
                  <div className="flex items-center space-x-3">
                    {/* Status Icon */}
                    <div className="flex-shrink-0">
                      {status === 'completed' && (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      )}
                      {status === 'current' && (
                        <div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center">
                          <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                        </div>
                      )}
                      {status === 'pending' && (
                        <Circle className="w-5 h-5 text-neutral-400" />
                      )}
                      {status === 'skipped' && (
                        <AlertCircle className="w-5 h-5 text-yellow-600" />
                      )}
                    </div>

                    {/* Step Info */}
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-medium text-neutral-900">
                          {step.stepNumber}. {step.title}
                        </span>
                        {step.isOptional && (
                          <span className="text-xs bg-neutral-100 text-neutral-600 px-2 py-0.5 rounded">
                            Optional
                          </span>
                        )}
                        <span className={`text-xs ${getComplexityColor(step.complexity)}`}>
                          {step.complexity}
                        </span>
                      </div>
                      
                      {/* Time Information */}
                      <div className="flex items-center space-x-4 mt-1 text-xs text-neutral-500">
                        <span>Est: {formatTime(step.estimatedMinutes)}</span>
                        {actualTime && (
                          <span>Actual: {formatTime(actualTime)}</span>
                        )}
                        {isCurrentStep && currentElapsed > 0 && (
                          <span>Elapsed: {formatTime(currentElapsed)}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Progress Indicator for Current Step */}
                  {isCurrentStep && (
                    <div className="flex-shrink-0">
                      <div className="w-16 text-right">
                        <div className="text-xs text-neutral-600">
                          {currentElapsed > 0 && step.estimatedMinutes > 0 && (
                            <div className="w-full bg-neutral-200 rounded-full h-1 mb-1">
                              <div 
                                className="bg-blue-600 h-1 rounded-full transition-all duration-1000"
                                style={{ 
                                  width: `${Math.min((currentElapsed / step.estimatedMinutes) * 100, 100)}%` 
                                }}
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white border border-neutral-200 rounded-lg p-3 text-center">
          <div className="text-2xl font-bold text-primary-600">
            {metrics.completedSteps}
          </div>
          <div className="text-xs text-neutral-600">Completed</div>
        </div>
        
        <div className="bg-white border border-neutral-200 rounded-lg p-3 text-center">
          <div className="text-2xl font-bold text-blue-600">
            {formatTime(metrics.adjustedRemainingTime)}
          </div>
          <div className="text-xs text-neutral-600">Remaining</div>
        </div>
        
        <div className="bg-white border border-neutral-200 rounded-lg p-3 text-center">
          <div className={`text-2xl font-bold ${getEfficiencyColor(metrics.efficiency)}`}>
            {(metrics.efficiency * 100).toFixed(0)}%
          </div>
          <div className="text-xs text-neutral-600">Efficiency</div>
        </div>
      </div>
    </div>
  );
};

// Compact progress estimator for inline use
export interface CompactProgressEstimatorProps {
  currentStep: number;
  totalSteps: number;
  estimatedTimeRemaining: number;
  className?: string;
}

export const CompactProgressEstimator: React.FC<CompactProgressEstimatorProps> = ({
  currentStep,
  totalSteps,
  estimatedTimeRemaining,
  className = ''
}) => {
  const progressPercentage = (currentStep / totalSteps) * 100;

  const formatTime = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };

  return (
    <div className={`flex items-center space-x-3 ${className}`}>
      <div className="flex items-center space-x-2">
        <div className="w-16 bg-neutral-200 rounded-full h-2">
          <div 
            className="bg-primary-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
        <span className="text-sm text-neutral-600">
          {currentStep}/{totalSteps}
        </span>
      </div>
      
      <div className="flex items-center space-x-1 text-sm text-neutral-600">
        <Clock className="w-3 h-3" />
        <span>{formatTime(estimatedTimeRemaining)} left</span>
      </div>
    </div>
  );
};

// Time tracking hook
export const useTimeTracking = (stepNumber: number) => {
  const [startTime, setStartTime] = useState<number | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);

  useEffect(() => {
    setStartTime(Date.now());
    const interval = setInterval(() => {
      if (startTime) {
        setElapsedTime(Math.round((Date.now() - startTime) / 1000 / 60));
      }
    }, 60000); // Update every minute

    return () => {
      clearInterval(interval);
    };
  }, [stepNumber, startTime]);

  const resetTimer = useCallback(() => {
    setStartTime(Date.now());
    setElapsedTime(0);
  }, []);

  const getElapsedTime = useCallback(() => {
    if (!startTime) return 0;
    return Math.round((Date.now() - startTime) / 1000 / 60);
  }, [startTime]);

  return {
    elapsedTime,
    resetTimer,
    getElapsedTime
  };
};

// Default step estimates for lawyer onboarding
export const getDefaultStepEstimates = (): StepEstimate[] => [
  {
    stepNumber: 1,
    title: 'Welcome & Terms',
    estimatedMinutes: 3,
    isCompleted: false,
    complexity: 'easy'
  },
  {
    stepNumber: 2,
    title: 'Professional Information',
    estimatedMinutes: 8,
    isCompleted: false,
    complexity: 'medium'
  },
  {
    stepNumber: 3,
    title: 'Practice Areas',
    estimatedMinutes: 10,
    isCompleted: false,
    complexity: 'medium'
  },
  {
    stepNumber: 4,
    title: 'Professional Profile',
    estimatedMinutes: 15,
    isCompleted: false,
    complexity: 'hard'
  },
  {
    stepNumber: 5,
    title: 'Pricing & Availability',
    estimatedMinutes: 12,
    isCompleted: false,
    complexity: 'medium'
  },
  {
    stepNumber: 6,
    title: 'Required Documents',
    estimatedMinutes: 20,
    isCompleted: false,
    complexity: 'hard'
  },
  {
    stepNumber: 7,
    title: 'Optional Documents',
    estimatedMinutes: 10,
    isCompleted: false,
    complexity: 'easy',
    isOptional: true
  },
  {
    stepNumber: 8,
    title: 'Professional References',
    estimatedMinutes: 8,
    isCompleted: false,
    complexity: 'medium'
  },
  {
    stepNumber: 9,
    title: 'Review & Submit',
    estimatedMinutes: 5,
    isCompleted: false,
    complexity: 'easy',
    dependencies: [1, 2, 3, 4, 5, 6, 8]
  }
];