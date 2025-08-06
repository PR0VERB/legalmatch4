import React from 'react';
import { useForm } from 'react-hook-form';
import { User } from 'lucide-react';
import Button from '../../ui/Button';
import Input from '../../ui/Input';
import type { ProfileStepData, StepNavigation } from '../../../types/onboarding';

interface ProfileStepProps {
  onComplete: (data: ProfileStepData) => void;
  onBack: () => void;
  initialData?: ProfileStepData;
  navigation: StepNavigation;
}

export const ProfileStep: React.FC<ProfileStepProps> = ({
  onComplete,
  onBack,
  initialData,
  navigation
}) => {
  const { register, handleSubmit, formState: { errors } } = useForm<ProfileStepData>({
    defaultValues: initialData || {
      professional_bio: '',
      languages_spoken: [],
      education_details: [],
      professional_memberships: [],
      awards_recognition: []
    }
  });

  const onSubmit = (data: ProfileStepData) => {
    onComplete(data);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <User className="w-8 h-8 text-primary-600" />
        </div>
        <h2 className="text-2xl font-bold text-neutral-900 mb-2">
          Professional Profile
        </h2>
        <p className="text-neutral-600">
          Create your public-facing profile information
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="bg-white border border-neutral-200 rounded-xl p-6">
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Professional Bio
            </label>
            <textarea
              {...register('professional_bio', { required: 'Bio is required' })}
              className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
              rows={6}
              placeholder="Describe your legal practice, experience, and approach to client service..."
            />
            {errors.professional_bio && (
              <p className="text-sm text-red-600 mt-1">{errors.professional_bio.message}</p>
            )}
          </div>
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
          
          <Button type="submit">
            Continue
          </Button>
        </div>
      </form>
    </div>
  );
};