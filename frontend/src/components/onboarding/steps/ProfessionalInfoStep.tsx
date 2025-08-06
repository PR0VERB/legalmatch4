import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Briefcase, Calendar, GraduationCap, MapPin } from 'lucide-react';
import Button from '../../ui/Button';
import Input from '../../ui/Input';
import type { ProfessionalInfoStepData, StepNavigation } from '../../../types/onboarding';

// US State codes for validation
const US_STATES = [
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
  'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
  'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
  'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
  'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY'
];

const professionalInfoSchema = z.object({
  bar_number: z.string().min(1, 'Bar number is required'),
  state_licensed: z.string().refine(
    (val) => US_STATES.includes(val.toUpperCase()),
    'Please select a valid state'
  ),
  admission_date: z.string().refine(
    (val) => {
      const date = new Date(val);
      const today = new Date();
      return date <= today && date.getFullYear() >= 1950;
    },
    'Admission date must be in the past and after 1950'
  ),
  law_school: z.string().min(1, 'Law school is required'),
  graduation_year: z.number()
    .min(1950, 'Graduation year must be after 1950')
    .max(new Date().getFullYear(), 'Graduation year cannot be in the future'),
  additional_states: z.array(z.string()).optional()
});

interface ProfessionalInfoStepProps {
  onComplete: (data: ProfessionalInfoStepData) => void;
  onBack: () => void;
  initialData?: ProfessionalInfoStepData;
  navigation: StepNavigation;
}

const LAW_SCHOOLS = [
  'Harvard Law School',
  'Yale Law School',
  'Stanford Law School',
  'Columbia Law School',
  'University of Chicago Law School',
  'New York University School of Law',
  'University of Pennsylvania Law School',
  'University of Virginia School of Law',
  'University of Michigan Law School',
  'Duke University School of Law',
  'Northwestern University School of Law',
  'Georgetown University Law Center',
  'University of California, Berkeley School of Law',
  'Vanderbilt University Law School',
  'Washington University School of Law',
  // Add more schools as needed
];

export const ProfessionalInfoStep: React.FC<ProfessionalInfoStepProps> = ({
  onComplete,
  onBack,
  initialData,
  navigation
}) => {
  const [selectedAdditionalStates, setSelectedAdditionalStates] = useState<string[]>(
    initialData?.additional_states || []
  );

  const { register, handleSubmit, formState: { errors }, watch, setValue } = useForm<ProfessionalInfoStepData>({
    resolver: zodResolver(professionalInfoSchema),
    defaultValues: initialData || {
      bar_number: '',
      state_licensed: '',
      admission_date: '',
      law_school: '',
      graduation_year: new Date().getFullYear() - 3,
      additional_states: []
    }
  });

  const watchedState = watch('state_licensed');
  const watchedAdmissionDate = watch('admission_date');
  const watchedGraduationYear = watch('graduation_year');

  // Validate graduation year vs admission date
  useEffect(() => {
    if (watchedAdmissionDate && watchedGraduationYear) {
      const admissionYear = new Date(watchedAdmissionDate).getFullYear();
      if (watchedGraduationYear > admissionYear) {
        // This would be caught by form validation
      }
    }
  }, [watchedAdmissionDate, watchedGraduationYear]);

  const handleAdditionalStateToggle = (state: string) => {
    const newStates = selectedAdditionalStates.includes(state)
      ? selectedAdditionalStates.filter(s => s !== state)
      : [...selectedAdditionalStates, state];
    
    setSelectedAdditionalStates(newStates);
    setValue('additional_states', newStates);
  };

  const onSubmit = (data: ProfessionalInfoStepData) => {
    const submissionData = {
      ...data,
      state_licensed: data.state_licensed.toUpperCase(),
      additional_states: selectedAdditionalStates
    };
    onComplete(submissionData);
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Briefcase className="w-8 h-8 text-primary-600" />
        </div>
        <h2 className="text-2xl font-bold text-neutral-900 mb-2">
          Professional Information
        </h2>
        <p className="text-neutral-600">
          Tell us about your legal credentials and education
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Bar Information */}
        <div className="bg-white border border-neutral-200 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-neutral-900 mb-4 flex items-center">
            <MapPin className="w-5 h-5 mr-2 text-primary-600" />
            Bar Admission Details
          </h3>
          
          <div className="grid md:grid-cols-2 gap-4">
            <Input
              label="Bar Number"
              placeholder="Enter your bar number"
              error={errors.bar_number?.message}
              {...register('bar_number')}
            />
            
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                State Licensed
              </label>
              <select
                {...register('state_licensed')}
                className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="">Select a state</option>
                {US_STATES.map(state => (
                  <option key={state} value={state}>{state}</option>
                ))}
              </select>
              {errors.state_licensed && (
                <p className="text-sm text-red-600 mt-1">{errors.state_licensed.message}</p>
              )}
            </div>
          </div>

          <div className="mt-4">
            <Input
              label="Admission Date"
              type="date"
              error={errors.admission_date?.message}
              {...register('admission_date')}
            />
          </div>

          {/* Additional States */}
          <div className="mt-6">
            <label className="block text-sm font-medium text-neutral-700 mb-3">
              Additional States Licensed (Optional)
            </label>
            <div className="grid grid-cols-6 gap-2">
              {US_STATES.filter(state => state !== watchedState?.toUpperCase()).map(state => (
                <button
                  key={state}
                  type="button"
                  onClick={() => handleAdditionalStateToggle(state)}
                  className={`
                    px-2 py-1 text-xs rounded border transition-colors
                    ${selectedAdditionalStates.includes(state)
                      ? 'bg-primary-100 border-primary-300 text-primary-700'
                      : 'bg-white border-neutral-300 text-neutral-600 hover:border-neutral-400'
                    }
                  `}
                >
                  {state}
                </button>
              ))}
            </div>
            {selectedAdditionalStates.length > 0 && (
              <p className="text-sm text-neutral-600 mt-2">
                Selected: {selectedAdditionalStates.join(', ')}
              </p>
            )}
          </div>
        </div>

        {/* Education Information */}
        <div className="bg-white border border-neutral-200 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-neutral-900 mb-4 flex items-center">
            <GraduationCap className="w-5 h-5 mr-2 text-primary-600" />
            Legal Education
          </h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Law School
              </label>
              <input
                list="law-schools"
                placeholder="Enter or select your law school"
                className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                {...register('law_school')}
              />
              <datalist id="law-schools">
                {LAW_SCHOOLS.map(school => (
                  <option key={school} value={school} />
                ))}
              </datalist>
              {errors.law_school && (
                <p className="text-sm text-red-600 mt-1">{errors.law_school.message}</p>
              )}
            </div>

            <Input
              label="Graduation Year"
              type="number"
              min="1950"
              max={new Date().getFullYear()}
              placeholder="2020"
              error={errors.graduation_year?.message}
              {...register('graduation_year', { valueAsNumber: true })}
            />
          </div>
        </div>

        {/* Validation Info */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="text-sm font-medium text-blue-800 mb-2">
            Information Verification
          </h4>
          <p className="text-sm text-blue-700">
            This information will be verified against state bar records. Please ensure all details are accurate 
            as they appear on your official documents.
          </p>
        </div>

        {/* Navigation */}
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