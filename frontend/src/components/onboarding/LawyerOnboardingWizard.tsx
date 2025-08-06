import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useOnboarding } from '../../hooks/useOnboarding';
import { OnboardingProgressBar } from './OnboardingProgressBar';
import { OnboardingNavigation } from './OnboardingNavigation';
import { OnboardingStepWrapper } from './OnboardingStepWrapper';
import LoadingSpinner from '../ui/LoadingSpinner';
import Button from '../ui/Button';
import { toast } from 'react-hot-toast';

// Step components
import { WelcomeStep } from './steps/WelcomeStep';
import { ProfessionalInfoStep } from './steps/ProfessionalInfoStep';
import { PracticeAreasStep } from './steps/PracticeAreasStep';
import { ProfileStep } from './steps/ProfileStep';
import { PricingStep } from './steps/PricingStep';
import { RequiredDocumentsStep } from './steps/RequiredDocumentsStep';
import { OptionalDocumentsStep } from './steps/OptionalDocumentsStep';
import { ReferencesStep } from './steps/ReferencesStep';
import { ReviewStep } from './steps/ReviewStep';

import type { SessionRecoveryData } from '../../types/onboarding';

interface LawyerOnboardingWizardProps {
  onComplete?: () => void;
  onExit?: () => void;
}

export const LawyerOnboardingWizard: React.FC<LawyerOnboardingWizardProps> = ({
  onComplete,
  onExit
}) => {
  const navigate = useNavigate();
  const {
    state,
    startSession,
    resumeSession,
    checkSessionRecovery,
    goToStep,
    goToNextStep,
    goToPreviousStep,
    getStepNavigation,
    saveStepData,
    submitOnboarding,
    clearError,
    resetOnboarding
  } = useOnboarding();

  const [showSessionRecovery, setShowSessionRecovery] = useState(false);
  const [recoveryData, setRecoveryData] = useState<SessionRecoveryData | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  // Check for existing session on mount
  useEffect(() => {
    const checkExistingSession = async () => {
      try {
        const recovery = await checkSessionRecovery();
        
        if (recovery.hasExistingSession && recovery.canResume) {
          setRecoveryData(recovery);
          setShowSessionRecovery(true);
        } else {
          // No existing session, start fresh
          setIsInitializing(false);
        }
      } catch (error) {
        console.error('Error checking session recovery:', error);
        setIsInitializing(false);
      }
    };

    checkExistingSession();
  }, [checkSessionRecovery]);

  // Handle session recovery decision
  const handleResumeSession = async () => {
    try {
      await resumeSession();
      setShowSessionRecovery(false);
      setIsInitializing(false);
      toast.success('Session resumed successfully');
    } catch (error) {
      toast.error('Failed to resume session');
      setShowSessionRecovery(false);
      setIsInitializing(false);
    }
  };

  const handleStartNewSession = async () => {
    try {
      resetOnboarding();
      setShowSessionRecovery(false);
      setIsInitializing(false);
    } catch (error) {
      toast.error('Failed to start new session');
    }
  };

  // Handle step completion
  const handleStepComplete = async (stepNumber: number, data: Record<string, any>) => {
    try {
      const validation = await saveStepData(stepNumber, data);
      
      if (validation.is_valid) {
        if (validation.next_step) {
          goToStep(validation.next_step);
        }
        toast.success('Step completed successfully');
      } else {
        toast.error('Please fix the validation errors before proceeding');
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to save step data');
    }
  };

  // Handle final submission
  const handleSubmit = async () => {
    try {
      await submitOnboarding();
      toast.success('Onboarding submitted successfully!');
      
      if (onComplete) {
        onComplete();
      } else {
        navigate('/lawyer/dashboard');
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to submit onboarding');
    }
  };

  // Handle exit
  const handleExit = () => {
    if (onExit) {
      onExit();
    } else {
      navigate('/lawyer/dashboard');
    }
  };

  // Render step content
  const renderStepContent = () => {
    const stepNavigation = getStepNavigation();
    
    switch (state.currentStep) {
      case 1:
        return (
          <WelcomeStep
            onComplete={(data) => handleStepComplete(1, data)}
            onStartSession={startSession}
            initialData={state.stepData.step_1}
            navigation={stepNavigation}
          />
        );
      case 2:
        return (
          <ProfessionalInfoStep
            onComplete={(data) => handleStepComplete(2, data)}
            onBack={goToPreviousStep}
            initialData={state.stepData.step_2}
            navigation={stepNavigation}
          />
        );
      case 3:
        return (
          <PracticeAreasStep
            onComplete={(data) => handleStepComplete(3, data)}
            onBack={goToPreviousStep}
            initialData={state.stepData.step_3}
            navigation={stepNavigation}
          />
        );
      case 4:
        return (
          <ProfileStep
            onComplete={(data) => handleStepComplete(4, data)}
            onBack={goToPreviousStep}
            initialData={state.stepData.step_4}
            navigation={stepNavigation}
          />
        );
      case 5:
        return (
          <PricingStep
            onComplete={(data) => handleStepComplete(5, data)}
            onBack={goToPreviousStep}
            initialData={state.stepData.step_5}
            navigation={stepNavigation}
          />
        );
      case 6:
        return (
          <RequiredDocumentsStep
            onComplete={(data) => handleStepComplete(6, data)}
            onBack={goToPreviousStep}
            initialData={state.stepData.step_6}
            navigation={stepNavigation}
          />
        );
      case 7:
        return (
          <OptionalDocumentsStep
            onComplete={(data) => handleStepComplete(7, data)}
            onBack={goToPreviousStep}
            initialData={state.stepData.step_7}
            navigation={stepNavigation}
          />
        );
      case 8:
        return (
          <ReferencesStep
            onComplete={(data) => handleStepComplete(8, data)}
            onBack={goToPreviousStep}
            initialData={state.stepData.step_8}
            navigation={stepNavigation}
          />
        );
      case 9:
        return (
          <ReviewStep
            onComplete={handleSubmit}
            onBack={goToPreviousStep}
            initialData={state.stepData.step_9}
            navigation={stepNavigation}
            allStepData={state.stepData}
          />
        );
      default:
        return <div>Invalid step</div>;
    }
  };

  // Show loading while initializing
  if (isInitializing) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <div className="text-center">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-neutral-600">Initializing onboarding...</p>
        </div>
      </div>
    );
  }

  // Show session recovery modal
  if (showSessionRecovery && recoveryData) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full">
          <h2 className="text-2xl font-bold text-neutral-900 mb-4">
            Resume Onboarding?
          </h2>
          <p className="text-neutral-600 mb-6">
            We found an existing onboarding session. You were on step {recoveryData.lastStep} of 9.
            Would you like to resume where you left off or start over?
          </p>
          
          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              onClick={handleResumeSession}
              className="flex-1"
            >
              Resume Session
            </Button>
            <Button
              onClick={handleStartNewSession}
              variant="outline"
              className="flex-1"
            >
              Start Over
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Header */}
      <div className="bg-white border-b border-neutral-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <h1 className="text-xl font-semibold text-neutral-900">
              Lawyer Onboarding
            </h1>
            <Button
              onClick={handleExit}
              variant="outline"
              size="sm"
            >
              Exit
            </Button>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      {state.session && (
        <div className="bg-white border-b border-neutral-200">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <OnboardingProgressBar
              currentStep={state.currentStep}
              totalSteps={9}
              completedSteps={state.session.completed_steps}
              progress={state.progress}
            />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {state.error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <p className="text-red-800">{state.error}</p>
              <Button
                onClick={clearError}
                variant="outline"
                size="sm"
              >
                Dismiss
              </Button>
            </div>
          </div>
        )}

        {/* Auto-save indicator */}
        {state.autoSave.isSaving && (
          <div className="mb-4 flex items-center text-sm text-neutral-600">
            <LoadingSpinner size="sm" className="mr-2" />
            Saving draft...
          </div>
        )}

        {state.autoSave.lastSaved && (
          <div className="mb-4 text-sm text-neutral-600">
            Last saved: {new Date(state.autoSave.lastSaved).toLocaleTimeString()}
          </div>
        )}

        {/* Step Content */}
        <OnboardingStepWrapper
          step={state.currentStep}
          isLoading={state.isLoading || state.isSaving}
          error={state.error}
        >
          {renderStepContent()}
        </OnboardingStepWrapper>

        {/* Navigation */}
        <div className="mt-8">
          <OnboardingNavigation
            currentStep={state.currentStep}
            totalSteps={9}
            navigation={getStepNavigation()}
            onPrevious={goToPreviousStep}
            onNext={goToNextStep}
            onStepClick={goToStep}
            isLoading={state.isLoading || state.isSaving}
          />
        </div>
      </div>
    </div>
  );
};