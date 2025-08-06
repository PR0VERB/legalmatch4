import React from 'react';
import { CheckCircle } from 'lucide-react';
import Button from '../../ui/Button';
import type { ReviewStepData, StepNavigation, CompleteOnboardingData } from '../../../types/onboarding';

interface ReviewStepProps {
  onComplete: () => void;
  onBack: () => void;
  initialData?: ReviewStepData;
  navigation: StepNavigation;
  allStepData: Partial<CompleteOnboardingData>;
}

export const ReviewStep: React.FC<ReviewStepProps> = ({
  onComplete,
  onBack,
  initialData,
  navigation,
  allStepData
}) => {
  const handleSubmit = () => {
    onComplete();
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="w-8 h-8 text-green-600" />
        </div>
        <h2 className="text-2xl font-bold text-neutral-900 mb-2">
          Review & Submit
        </h2>
        <p className="text-neutral-600">
          Review your information and submit for verification
        </p>
      </div>

      <div className="bg-white border border-neutral-200 rounded-xl p-6 mb-6">
        <h3 className="text-lg font-semibold text-neutral-900 mb-4">
          Application Summary
        </h3>
        
        <div className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-neutral-50 rounded-lg p-4">
              <h4 className="font-medium text-neutral-900 mb-2">Professional Info</h4>
              <p className="text-sm text-neutral-600">
                {allStepData.step_2?.bar_number ? 'Completed' : 'Pending'}
              </p>
            </div>
            
            <div className="bg-neutral-50 rounded-lg p-4">
              <h4 className="font-medium text-neutral-900 mb-2">Practice Areas</h4>
              <p className="text-sm text-neutral-600">
                {allStepData.step_3?.practice_areas?.length ? 
                  `${allStepData.step_3.practice_areas.length} areas selected` : 
                  'Pending'
                }
              </p>
            </div>
            
            <div className="bg-neutral-50 rounded-lg p-4">
              <h4 className="font-medium text-neutral-900 mb-2">Profile</h4>
              <p className="text-sm text-neutral-600">
                {allStepData.step_4?.professional_bio ? 'Completed' : 'Pending'}
              </p>
            </div>
            
            <div className="bg-neutral-50 rounded-lg p-4">
              <h4 className="font-medium text-neutral-900 mb-2">Pricing</h4>
              <p className="text-sm text-neutral-600">
                {allStepData.step_5?.consultation_fee ? 
                  `$${allStepData.step_5.consultation_fee} consultation fee` : 
                  'Pending'
                }
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-6">
        <h4 className="font-medium text-blue-900 mb-2">What happens next?</h4>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Your application will be reviewed within 3-5 business days</li>
          <li>• We'll verify your credentials and documents</li>
          <li>• You'll receive an email notification once approved</li>
          <li>• Your profile will go live and you can start accepting clients</li>
        </ul>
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
        
        <Button onClick={handleSubmit} size="lg">
          Submit Application
        </Button>
      </div>
    </div>
  );
};