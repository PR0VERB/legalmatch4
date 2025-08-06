import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Scale, Plus, Trash2, Briefcase } from 'lucide-react';
import Button from '../../ui/Button';
import Input from '../../ui/Input';
import type { PracticeAreasStepData, PracticeAreaExperience, PreviousFirm, StepNavigation } from '../../../types/onboarding';

const practiceAreasSchema = z.object({
  practice_areas: z.array(z.object({
    practice_area_id: z.string().min(1, 'Practice area is required'),
    years_experience: z.number().min(0, 'Experience must be 0 or greater'),
    specialization_notes: z.string().optional(),
    is_primary: z.boolean()
  })).min(1, 'At least one practice area is required'),
  total_years_practicing: z.number().min(0, 'Total years must be 0 or greater'),
  previous_firms: z.array(z.object({
    firm_name: z.string().min(1, 'Firm name is required'),
    position: z.string().min(1, 'Position is required'),
    start_date: z.string().min(1, 'Start date is required'),
    end_date: z.string().optional(),
    is_current: z.boolean()
  })).optional()
});

interface PracticeAreasStepProps {
  onComplete: (data: PracticeAreasStepData) => void;
  onBack: () => void;
  initialData?: PracticeAreasStepData;
  navigation: StepNavigation;
}

// Mock practice areas - in real app, this would come from API
const PRACTICE_AREAS = [
  { id: '1', name: 'Corporate Law', description: 'Business and commercial law' },
  { id: '2', name: 'Criminal Law', description: 'Criminal defense and prosecution' },
  { id: '3', name: 'Family Law', description: 'Divorce, custody, and family matters' },
  { id: '4', name: 'Real Estate Law', description: 'Property transactions and disputes' },
  { id: '5', name: 'Personal Injury', description: 'Accident and injury claims' },
  { id: '6', name: 'Employment Law', description: 'Workplace and labor issues' },
  { id: '7', name: 'Immigration Law', description: 'Visa and immigration matters' },
  { id: '8', name: 'Intellectual Property', description: 'Patents, trademarks, and IP' },
  { id: '9', name: 'Tax Law', description: 'Tax planning and disputes' },
  { id: '10', name: 'Environmental Law', description: 'Environmental regulations' },
  { id: '11', name: 'Healthcare Law', description: 'Medical and healthcare regulations' },
  { id: '12', name: 'Bankruptcy Law', description: 'Debt relief and bankruptcy' }
];

export const PracticeAreasStep: React.FC<PracticeAreasStepProps> = ({
  onComplete,
  onBack,
  initialData,
  navigation
}) => {
  const [practiceAreas, setPracticeAreas] = useState<PracticeAreaExperience[]>(
    initialData?.practice_areas || [{ practice_area_id: '', years_experience: 0, specialization_notes: '', is_primary: true }]
  );
  const [previousFirms, setPreviousFirms] = useState<PreviousFirm[]>(
    initialData?.previous_firms || []
  );

  const { register, handleSubmit, formState: { errors }, setValue, watch } = useForm<PracticeAreasStepData>({
    resolver: zodResolver(practiceAreasSchema),
    defaultValues: initialData || {
      practice_areas: practiceAreas,
      total_years_practicing: 0,
      previous_firms: previousFirms
    }
  });

  const totalYears = watch('total_years_practicing');

  // Update form values when state changes
  useEffect(() => {
    setValue('practice_areas', practiceAreas);
  }, [practiceAreas, setValue]);

  useEffect(() => {
    setValue('previous_firms', previousFirms);
  }, [previousFirms, setValue]);

  const addPracticeArea = () => {
    setPracticeAreas([...practiceAreas, { 
      practice_area_id: '', 
      years_experience: 0, 
      specialization_notes: '', 
      is_primary: false 
    }]);
  };

  const removePracticeArea = (index: number) => {
    if (practiceAreas.length > 1) {
      const newAreas = practiceAreas.filter((_, i) => i !== index);
      // Ensure at least one is primary
      if (!newAreas.some(area => area.is_primary) && newAreas.length > 0) {
        newAreas[0].is_primary = true;
      }
      setPracticeAreas(newAreas);
    }
  };

  const updatePracticeArea = (index: number, field: keyof PracticeAreaExperience, value: any) => {
    const newAreas = [...practiceAreas];
    newAreas[index] = { ...newAreas[index], [field]: value };
    
    // Handle primary selection - only one can be primary
    if (field === 'is_primary' && value) {
      newAreas.forEach((area, i) => {
        if (i !== index) area.is_primary = false;
      });
    }
    
    setPracticeAreas(newAreas);
  };

  const addPreviousFirm = () => {
    setPreviousFirms([...previousFirms, {
      firm_name: '',
      position: '',
      start_date: '',
      end_date: '',
      is_current: false
    }]);
  };

  const removePreviousFirm = (index: number) => {
    setPreviousFirms(previousFirms.filter((_, i) => i !== index));
  };

  const updatePreviousFirm = (index: number, field: keyof PreviousFirm, value: any) => {
    const newFirms = [...previousFirms];
    newFirms[index] = { ...newFirms[index], [field]: value };
    
    // If marked as current, clear end date
    if (field === 'is_current' && value) {
      newFirms[index].end_date = '';
    }
    
    setPreviousFirms(newFirms);
  };

  const onSubmit = (data: PracticeAreasStepData) => {
    onComplete({
      ...data,
      practice_areas: practiceAreas,
      previous_firms: previousFirms
    });
  };

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Scale className="w-8 h-8 text-primary-600" />
        </div>
        <h2 className="text-2xl font-bold text-neutral-900 mb-2">
          Practice Areas & Experience
        </h2>
        <p className="text-neutral-600">
          Tell us about your areas of legal expertise and professional experience
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {/* Total Experience */}
        <div className="bg-white border border-neutral-200 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-neutral-900 mb-4">
            Overall Experience
          </h3>
          <div className="max-w-xs">
            <Input
              label="Total Years Practicing Law"
              type="number"
              min="0"
              step="0.5"
              placeholder="5"
              error={errors.total_years_practicing?.message}
              {...register('total_years_practicing', { valueAsNumber: true })}
            />
          </div>
        </div>

        {/* Practice Areas */}
        <div className="bg-white border border-neutral-200 rounded-xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-neutral-900">
              Practice Areas
            </h3>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addPracticeArea}
              leftIcon={<Plus className="w-4 h-4" />}
            >
              Add Area
            </Button>
          </div>

          <div className="space-y-6">
            {practiceAreas.map((area, index) => (
              <div key={index} className="border border-neutral-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-medium text-neutral-900">
                    Practice Area {index + 1}
                  </h4>
                  {practiceAreas.length > 1 && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => removePracticeArea(index)}
                      leftIcon={<Trash2 className="w-4 h-4" />}
                    >
                      Remove
                    </Button>
                  )}
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-2">
                      Practice Area
                    </label>
                    <select
                      value={area.practice_area_id}
                      onChange={(e) => updatePracticeArea(index, 'practice_area_id', e.target.value)}
                      className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                    >
                      <option value="">Select practice area</option>
                      {PRACTICE_AREAS.map(pa => (
                        <option key={pa.id} value={pa.id}>{pa.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-2">
                      Years of Experience
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.5"
                      value={area.years_experience}
                      onChange={(e) => updatePracticeArea(index, 'years_experience', parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                      placeholder="0"
                    />
                  </div>
                </div>

                <div className="mt-4">
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Specialization Notes (Optional)
                  </label>
                  <textarea
                    value={area.specialization_notes}
                    onChange={(e) => updatePracticeArea(index, 'specialization_notes', e.target.value)}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                    rows={2}
                    placeholder="Describe your specific expertise or notable cases..."
                  />
                </div>

                <div className="mt-4">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={area.is_primary}
                      onChange={(e) => updatePracticeArea(index, 'is_primary', e.target.checked)}
                      className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-neutral-300 rounded"
                    />
                    <span className="ml-2 text-sm text-neutral-700">
                      Primary practice area
                    </span>
                  </label>
                </div>
              </div>
            ))}
          </div>

          {errors.practice_areas && (
            <p className="text-sm text-red-600 mt-2">{errors.practice_areas.message}</p>
          )}
        </div>

        {/* Previous Firms */}
        <div className="bg-white border border-neutral-200 rounded-xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-neutral-900 flex items-center">
              <Briefcase className="w-5 h-5 mr-2 text-primary-600" />
              Previous Employment (Optional)
            </h3>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addPreviousFirm}
              leftIcon={<Plus className="w-4 h-4" />}
            >
              Add Firm
            </Button>
          </div>

          {previousFirms.length === 0 ? (
            <p className="text-neutral-600 text-center py-8">
              No previous firms added. Click "Add Firm" to include your employment history.
            </p>
          ) : (
            <div className="space-y-6">
              {previousFirms.map((firm, index) => (
                <div key={index} className="border border-neutral-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-medium text-neutral-900">
                      Firm {index + 1}
                    </h4>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => removePreviousFirm(index)}
                      leftIcon={<Trash2 className="w-4 h-4" />}
                    >
                      Remove
                    </Button>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder="Firm name"
                      value={firm.firm_name}
                      onChange={(e) => updatePreviousFirm(index, 'firm_name', e.target.value)}
                      className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                    />
                    <input
                      type="text"
                      placeholder="Position/Title"
                      value={firm.position}
                      onChange={(e) => updatePreviousFirm(index, 'position', e.target.value)}
                      className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                    />
                  </div>

                  <div className="grid md:grid-cols-2 gap-4 mt-4">
                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-1">
                        Start Date
                      </label>
                      <input
                        type="date"
                        value={firm.start_date}
                        onChange={(e) => updatePreviousFirm(index, 'start_date', e.target.value)}
                        className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-1">
                        End Date
                      </label>
                      <input
                        type="date"
                        value={firm.end_date}
                        onChange={(e) => updatePreviousFirm(index, 'end_date', e.target.value)}
                        disabled={firm.is_current}
                        className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:ring-primary-500 focus:border-primary-500 disabled:bg-neutral-100"
                      />
                    </div>
                  </div>

                  <div className="mt-4">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={firm.is_current}
                        onChange={(e) => updatePreviousFirm(index, 'is_current', e.target.checked)}
                        className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-neutral-300 rounded"
                      />
                      <span className="ml-2 text-sm text-neutral-700">
                        Current position
                      </span>
                    </label>
                  </div>
                </div>
              ))}
            </div>
          )}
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