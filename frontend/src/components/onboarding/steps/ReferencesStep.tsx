import React from 'react';
import { Users } from 'lucide-react';
import Button from '../../ui/Button';
import type { ReferencesStepData, StepNavigation } from '../../../types/onboarding';

interface ReferencesStepProps {
  onComplete: (data: ReferencesStepData) => void;
  onBack: () => void;
  initialData?: ReferencesStepData;
  navigation: StepNavigation;
}

export const ReferencesStep: React.FC<ReferencesStepProps> = ({
  onComplete,
  onBack,
  initialData,
  navigation
}) => {
  const handleSubmit = () => {
    onComplete({ 
      references: [],
      reference_permission: true 
    });
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Users className="w-8 h-8 text-primary-600" />
        </div>
        <h2 className="text-2xl font-bold text-neutral-900 mb-2">
          Professional References
        </h2>
        <p className="text-neutral-600">
          Provide professional references for verification
        </p>
      </div>

      <div className="bg-white border border-neutral-200 rounded-xl p-6 mb-6">
        <p className="text-neutral-600">Professional references form will be implemented here.</p>
      </div>

      <div className="flex items-center justify-between pt-6">
        <Button
          type="button"
          variant="outline"
          onClick={onBack}
          disabled={!navigation.canGoBack}
        >
          Back
        </Button>
        
        <Button onClick={handleSubmit}>
          Continue
        </Button>
      </div>
    </div>
  );
};