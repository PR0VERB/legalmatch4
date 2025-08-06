import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Button from '../ui/Button';
import type { StepNavigation } from '../../types/onboarding';

interface OnboardingNavigationProps {
  currentStep: number;
  totalSteps: number;
  navigation: StepNavigation;
  onPrevious: () => void;
  onNext: () => void;
  onStepClick?: (step: number) => void;
  isLoading?: boolean;
}

export const OnboardingNavigation: React.FC<OnboardingNavigationProps> = ({
  currentStep,
  totalSteps,
  navigation,
  onPrevious,
  onNext,
  onStepClick,
  isLoading = false
}) => {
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

  return (
    <div className="space-y-6">
      {/* Main Navigation Buttons */}
      <div className="flex items-center justify-between">
        <div>
          {navigation.canGoBack && (
            <Button
              onClick={onPrevious}
              variant="outline"
              disabled={isLoading}
              leftIcon={<ChevronLeft className="w-4 h-4" />}
            >
              Previous
            </Button>
          )}
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-sm text-neutral-600">
            Step {currentStep} of {totalSteps}
          </span>
        </div>

        <div>
          {navigation.canGoNext && navigation.nextStep && (
            <Button
              onClick={onNext}
              disabled={isLoading}
              rightIcon={<ChevronRight className="w-4 h-4" />}
            >
              {navigation.nextStep === totalSteps ? 'Review' : 'Next'}
            </Button>
          )}
        </div>
      </div>

      {/* Step Quick Navigation (Desktop) */}
      {onStepClick && (
        <div className="hidden lg:block">
          <div className="bg-neutral-50 rounded-lg p-4">
            <h4 className="text-sm font-medium text-neutral-700 mb-3">
              Quick Navigation
            </h4>
            <div className="grid grid-cols-3 gap-2">
              {Array.from({ length: totalSteps }, (_, index) => {
                const step = index + 1;
                const title = stepTitles[index] || `Step ${step}`;
                const isCurrent = step === currentStep;
                const isAccessible = step <= currentStep; // Can only go to current or previous steps
                
                return (
                  <button
                    key={step}
                    onClick={() => isAccessible ? onStepClick(step) : undefined}
                    disabled={!isAccessible || isLoading}
                    className={`
                      text-left p-2 rounded-md text-sm transition-colors
                      ${isCurrent 
                        ? 'bg-primary-100 text-primary-700 border border-primary-200' 
                        : isAccessible
                          ? 'bg-white text-neutral-700 border border-neutral-200 hover:bg-neutral-50'
                          : 'bg-neutral-100 text-neutral-400 border border-neutral-200 cursor-not-allowed'
                      }
                    `}
                  >
                    <div className="font-medium">
                      {step}. {title}
                    </div>
                    {isCurrent && (
                      <div className="text-xs text-primary-600 mt-1">
                        Current Step
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Step Navigation */}
      {onStepClick && (
        <div className="lg:hidden">
          <div className="bg-neutral-50 rounded-lg p-4">
            <h4 className="text-sm font-medium text-neutral-700 mb-3">
              Jump to Step
            </h4>
            <select
              value={currentStep}
              onChange={(e) => {
                const step = parseInt(e.target.value);
                if (step <= currentStep) {
                  onStepClick(step);
                }
              }}
              disabled={isLoading}
              className="w-full px-3 py-2 border border-neutral-300 rounded-md text-sm"
            >
              {Array.from({ length: totalSteps }, (_, index) => {
                const step = index + 1;
                const title = stepTitles[index] || `Step ${step}`;
                const isAccessible = step <= currentStep;
                
                return (
                  <option 
                    key={step} 
                    value={step}
                    disabled={!isAccessible}
                  >
                    {step}. {title}
                    {step === currentStep ? ' (Current)' : ''}
                  </option>
                );
              })}
            </select>
          </div>
        </div>
      )}

      {/* Navigation Help */}
      <div className="text-center">
        <div className="text-xs text-neutral-500">
          {navigation.canGoBack && navigation.canGoNext && (
            <>Use the Previous/Next buttons or click on completed steps to navigate</>
          )}
          {navigation.canGoBack && !navigation.canGoNext && (
            <>Complete this step to continue, or go back to make changes</>
          )}
          {!navigation.canGoBack && navigation.canGoNext && (
            <>Complete this step to continue to the next step</>
          )}
          {!navigation.canGoBack && !navigation.canGoNext && (
            <>Complete all required fields to proceed</>
          )}
        </div>
      </div>
    </div>
  );
};