import React from 'react';
import { Image } from 'lucide-react';
import Button from '../../ui/Button';
import type { OptionalDocumentsStepData, StepNavigation } from '../../../types/onboarding';

interface OptionalDocumentsStepProps {
  onComplete: (data: OptionalDocumentsStepData) => void;
  onBack: () => void;
  initialData?: OptionalDocumentsStepData;
  navigation: StepNavigation;
}

export const OptionalDocumentsStep: React.FC<OptionalDocumentsStepProps> = ({
  onComplete,
  onBack,
  initialData,
  navigation
}) => {
  const handleSubmit = () => {
    onComplete({ documents: [] });
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Image className="w-8 h-8 text-primary-600" />
        </div>
        <h2 className="text-2xl font-bold text-neutral-900 mb-2">
          Optional Documents
        </h2>
        <p className="text-neutral-600">
          Upload additional materials to enhance your profile
        </p>
      </div>

      <div className="bg-white border border-neutral-200 rounded-xl p-6 mb-6">
        <p className="text-neutral-600">Optional document upload functionality will be implemented here.</p>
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