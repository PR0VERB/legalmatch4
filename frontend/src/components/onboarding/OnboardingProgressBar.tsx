import React from 'react';
import { Check, Clock, Lock } from 'lucide-react';
import type { OnboardingProgressResponse } from '../../types/onboarding';

interface OnboardingProgressBarProps {
  currentStep: number;
  totalSteps: number;
  completedSteps: number[];
  progress?: OnboardingProgressResponse | null;
}

const stepTitles = [
  'Welcome',
  'Professional Info',
  'Practice Areas',
  'Profile',
  'Pricing',
  'Required Documents',
  'Optional Documents',
  'References',
  'Review & Submit'
];

export const OnboardingProgressBar: React.FC<OnboardingProgressBarProps> = ({
  currentStep,
  totalSteps,
  completedSteps,
  progress
}) => {
  const getStepStatus = (step: number) => {
    if (completedSteps.includes(step)) {
      return 'completed';
    } else if (step === currentStep) {
      return 'current';
    } else if (step < currentStep) {
      return 'available';
    } else {
      return 'locked';
    }
  };

  const getStepIcon = (step: number, status: string) => {
    switch (status) {
      case 'completed':
        return <Check className="w-4 h-4 text-white" />;
      case 'current':
        return <Clock className="w-4 h-4 text-white" />;
      case 'locked':
        return <Lock className="w-4 h-4 text-neutral-400" />;
      default:
        return <span className="text-sm font-medium text-neutral-600">{step}</span>;
    }
  };

  const getStepClasses = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-500 border-green-500';
      case 'current':
        return 'bg-primary-500 border-primary-500';
      case 'available':
        return 'bg-white border-neutral-300 hover:border-primary-300';
      case 'locked':
        return 'bg-neutral-100 border-neutral-200';
      default:
        return 'bg-white border-neutral-300';
    }
  };

  const getConnectorClasses = (step: number) => {
    if (completedSteps.includes(step)) {
      return 'bg-green-500';
    } else if (step < currentStep) {
      return 'bg-primary-500';
    } else {
      return 'bg-neutral-200';
    }
  };

  const completionPercentage = progress?.completion_percentage || 
    Math.round((completedSteps.length / totalSteps) * 100);

  return (
    <div className="w-full">
      {/* Overall Progress */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-semibold text-neutral-900">
            Onboarding Progress
          </h3>
          <span className="text-sm font-medium text-neutral-600">
            {completionPercentage}% Complete
          </span>
        </div>
        
        <div className="w-full bg-neutral-200 rounded-full h-2">
          <div 
            className="bg-primary-500 h-2 rounded-full transition-all duration-300 ease-out"
            style={{ width: `${completionPercentage}%` }}
          />
        </div>
        
        <div className="flex items-center justify-between mt-2 text-sm text-neutral-600">
          <span>Step {currentStep} of {totalSteps}</span>
          {progress?.estimated_time_remaining && (
            <span>~{progress.estimated_time_remaining} min remaining</span>
          )}
        </div>
      </div>

      {/* Step Indicators */}
      <div className="relative">
        {/* Desktop View */}
        <div className="hidden md:flex items-center justify-between">
          {Array.from({ length: totalSteps }, (_, index) => {
            const step = index + 1;
            const status = getStepStatus(step);
            const title = stepTitles[index] || `Step ${step}`;
            
            return (
              <div key={step} className="flex flex-col items-center relative">
                {/* Connector Line */}
                {step < totalSteps && (
                  <div 
                    className={`absolute top-6 left-6 w-full h-0.5 ${getConnectorClasses(step)}`}
                    style={{ width: 'calc(100% + 2rem)' }}
                  />
                )}
                
                {/* Step Circle */}
                <div 
                  className={`
                    relative z-10 w-12 h-12 rounded-full border-2 flex items-center justify-center
                    transition-all duration-200 ${getStepClasses(status)}
                  `}
                >
                  {getStepIcon(step, status)}
                </div>
                
                {/* Step Title */}
                <div className="mt-2 text-center">
                  <div className={`
                    text-xs font-medium
                    ${status === 'current' ? 'text-primary-600' : 
                      status === 'completed' ? 'text-green-600' : 
                      'text-neutral-600'}
                  `}>
                    {title}
                  </div>
                  {status === 'current' && (
                    <div className="text-xs text-neutral-500 mt-1">
                      In Progress
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Mobile View */}
        <div className="md:hidden">
          <div className="flex items-center space-x-2 overflow-x-auto pb-2">
            {Array.from({ length: totalSteps }, (_, index) => {
              const step = index + 1;
              const status = getStepStatus(step);
              
              return (
                <div key={step} className="flex items-center flex-shrink-0">
                  <div 
                    className={`
                      w-8 h-8 rounded-full border-2 flex items-center justify-center
                      transition-all duration-200 ${getStepClasses(status)}
                    `}
                  >
                    {status === 'completed' ? (
                      <Check className="w-3 h-3 text-white" />
                    ) : (
                      <span className="text-xs font-medium">
                        {step}
                      </span>
                    )}
                  </div>
                  
                  {step < totalSteps && (
                    <div 
                      className={`w-4 h-0.5 ${getConnectorClasses(step)}`}
                    />
                  )}
                </div>
              );
            })}
          </div>
          
          {/* Current Step Title */}
          <div className="mt-3 text-center">
            <div className="text-sm font-medium text-primary-600">
              Step {currentStep}: {stepTitles[currentStep - 1]}
            </div>
          </div>
        </div>
      </div>

      {/* Step Summary */}
      {progress?.step_summaries && (
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-green-50 border border-green-200 rounded-lg p-3">
            <div className="text-sm font-medium text-green-800">Completed</div>
            <div className="text-lg font-bold text-green-900">
              {completedSteps.length}
            </div>
          </div>
          
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <div className="text-sm font-medium text-blue-800">Current</div>
            <div className="text-lg font-bold text-blue-900">
              Step {currentStep}
            </div>
          </div>
          
          <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-3">
            <div className="text-sm font-medium text-neutral-600">Remaining</div>
            <div className="text-lg font-bold text-neutral-900">
              {totalSteps - completedSteps.length}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};