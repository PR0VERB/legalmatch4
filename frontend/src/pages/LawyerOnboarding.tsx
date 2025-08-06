import React from 'react';
import { useNavigate } from 'react-router-dom';
import { LawyerOnboardingWizard } from '../components/onboarding/LawyerOnboardingWizard';
import { toast } from 'react-hot-toast';

const LawyerOnboarding: React.FC = () => {
  const navigate = useNavigate();

  const handleOnboardingComplete = () => {
    toast.success('Onboarding completed successfully! Welcome to LegalMatch.');
    navigate('/lawyer/dashboard');
  };

  const handleOnboardingExit = () => {
    navigate('/lawyer/dashboard');
  };

  return (
    <LawyerOnboardingWizard
      onComplete={handleOnboardingComplete}
      onExit={handleOnboardingExit}
    />
  );
};

export default LawyerOnboarding;