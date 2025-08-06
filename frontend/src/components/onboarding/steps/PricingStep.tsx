import React from 'react';
import { useForm } from 'react-hook-form';
import { DollarSign } from 'lucide-react';
import Button from '../../ui/Button';
import Input from '../../ui/Input';
import type { PricingStepData, StepNavigation } from '../../../types/onboarding';

interface PricingStepProps {
  onComplete: (data: PricingStepData) => void;
  onBack: () => void;
  initialData?: PricingStepData;
  navigation: StepNavigation;
}

export const PricingStep: React.FC<PricingStepProps> = ({
  onComplete,
  onBack,
  initialData,
  navigation
}) => {
  const { register, handleSubmit, formState: { errors } } = useForm<PricingStepData>({
    defaultValues: initialData || {
      consultation_fee: 200,
      hourly_rate: 500,
      fee_structure_notes: '',
      availability_schedule: {
        monday: { start: '09:00', end: '17:00', available: true },
        tuesday: { start: '09:00', end: '17:00', available: true },
        wednesday: { start: '09:00', end: '17:00', available: true },
        thursday: { start: '09:00', end: '17:00', available: true },
        friday: { start: '09:00', end: '17:00', available: true },
        saturday: { start: '09:00', end: '13:00', available: false },
        sunday: { start: '09:00', end: '13:00', available: false }
      },
      timezone: 'America/New_York',
      consultation_types: ['video'],
      advance_booking_days: 7,
      consultation_duration_options: [30, 60]
    }
  });

  const onSubmit = (data: PricingStepData) => {
    onComplete(data);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <DollarSign className="w-8 h-8 text-primary-600" />
        </div>
        <h2 className="text-2xl font-bold text-neutral-900 mb-2">
          Pricing & Availability
        </h2>
        <p className="text-neutral-600">
          Set your consultation fees and availability
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="bg-white border border-neutral-200 rounded-xl p-6">
          <div className="grid md:grid-cols-2 gap-4">
            <Input
              label="Consultation Fee ($)"
              type="number"
              min="50"
              max="1000"
              {...register('consultation_fee', { 
                required: 'Consultation fee is required',
                valueAsNumber: true 
              })}
              error={errors.consultation_fee?.message}
            />
            <Input
              label="Hourly Rate ($)"
              type="number"
              min="100"
              max="2000"
              {...register('hourly_rate', { valueAsNumber: true })}
              error={errors.hourly_rate?.message}
            />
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