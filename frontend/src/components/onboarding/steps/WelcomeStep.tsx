import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Scale, Shield, CheckCircle, Clock, FileText } from 'lucide-react';
import Button from '../../ui/Button';
import type { WelcomeStepData, StepNavigation } from '../../../types/onboarding';

const welcomeSchema = z.object({
  terms_agreed: z.boolean().refine(val => val === true, 'You must agree to the terms of service'),
  privacy_policy_agreed: z.boolean().refine(val => val === true, 'You must agree to the privacy policy'),
  lawyer_status_confirmed: z.boolean().refine(val => val === true, 'You must confirm your lawyer status'),
  verification_requirements_understood: z.boolean().refine(val => val === true, 'You must understand the verification requirements')
});

interface WelcomeStepProps {
  onComplete: (data: WelcomeStepData) => void;
  onStartSession: (termsAgreed: boolean) => Promise<void>;
  initialData?: WelcomeStepData;
  navigation: StepNavigation;
}

export const WelcomeStep: React.FC<WelcomeStepProps> = ({
  onComplete,
  onStartSession,
  initialData,
  navigation
}) => {
  const [isStarting, setIsStarting] = useState(false);
  
  const { register, handleSubmit, formState: { errors }, watch } = useForm<WelcomeStepData>({
    resolver: zodResolver(welcomeSchema),
    defaultValues: initialData || {
      terms_agreed: false,
      privacy_policy_agreed: false,
      lawyer_status_confirmed: false,
      verification_requirements_understood: false
    }
  });

  const watchedValues = watch();
  const allAgreed = Object.values(watchedValues).every(Boolean);

  const onSubmit = async (data: WelcomeStepData) => {
    try {
      setIsStarting(true);
      
      // Start the onboarding session first
      await onStartSession(true);
      
      // Then complete this step
      onComplete(data);
    } catch (error) {
      console.error('Error starting session:', error);
    } finally {
      setIsStarting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <Scale className="w-10 h-10 text-primary-600" />
        </div>
        <h1 className="text-3xl font-bold text-neutral-900 mb-4">
          Welcome to LegalMatch
        </h1>
        <p className="text-lg text-neutral-600 max-w-2xl mx-auto">
          Join our platform as a verified lawyer and connect with clients who need your expertise. 
          Let's get you set up with a comprehensive profile that showcases your legal practice.
        </p>
      </div>

      {/* Process Overview */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-8">
        <h2 className="text-lg font-semibold text-blue-900 mb-4 flex items-center">
          <CheckCircle className="w-5 h-5 mr-2" />
          What to Expect
        </h2>
        <div className="grid md:grid-cols-3 gap-4">
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
              <FileText className="w-4 h-4 text-blue-600" />
            </div>
            <div>
              <h3 className="font-medium text-blue-900">9-Step Process</h3>
              <p className="text-sm text-blue-700">Complete profile, upload documents, and verify credentials</p>
            </div>
          </div>
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
              <Clock className="w-4 h-4 text-blue-600" />
            </div>
            <div>
              <h3 className="font-medium text-blue-900">15-20 Minutes</h3>
              <p className="text-sm text-blue-700">Estimated time to complete the entire onboarding</p>
            </div>
          </div>
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
              <Shield className="w-4 h-4 text-blue-600" />
            </div>
            <div>
              <h3 className="font-medium text-blue-900">Secure & Private</h3>
              <p className="text-sm text-blue-700">Your information is encrypted and protected</p>
            </div>
          </div>
        </div>
      </div>

      {/* Verification Requirements */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 mb-8">
        <h2 className="text-lg font-semibold text-amber-900 mb-4">
          Required Documents for Verification
        </h2>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <h3 className="font-medium text-amber-900 mb-2">Required Documents:</h3>
            <ul className="text-sm text-amber-800 space-y-1">
              <li>• Bar Certificate</li>
              <li>• Professional License</li>
              <li>• Malpractice Insurance Certificate</li>
              <li>• Law Degree/Diploma</li>
            </ul>
          </div>
          <div>
            <h3 className="font-medium text-amber-900 mb-2">Optional Documents:</h3>
            <ul className="text-sm text-amber-800 space-y-1">
              <li>• Professional Headshot</li>
              <li>• Resume/CV</li>
              <li>• Office Photos</li>
              <li>• Additional Certifications</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Terms and Agreements */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="bg-white border border-neutral-200 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-neutral-900 mb-6">
            Terms and Agreements
          </h2>
          
          <div className="space-y-4">
            {/* Terms of Service */}
            <div className="flex items-start space-x-3">
              <input
                type="checkbox"
                id="terms_agreed"
                {...register('terms_agreed')}
                className="mt-1 h-4 w-4 text-primary-600 focus:ring-primary-500 border-neutral-300 rounded"
              />
              <div className="flex-1">
                <label htmlFor="terms_agreed" className="text-sm font-medium text-neutral-900">
                  I agree to the Terms of Service for Lawyers
                </label>
                <p className="text-xs text-neutral-600 mt-1">
                  By checking this box, you agree to our lawyer-specific terms including fee structures, 
                  client interaction guidelines, and professional conduct requirements.
                  <a href="/terms/lawyers" target="_blank" className="text-primary-600 hover:text-primary-700 ml-1">
                    Read full terms →
                  </a>
                </p>
                {errors.terms_agreed && (
                  <p className="text-xs text-red-600 mt-1">{errors.terms_agreed.message}</p>
                )}
              </div>
            </div>

            {/* Privacy Policy */}
            <div className="flex items-start space-x-3">
              <input
                type="checkbox"
                id="privacy_policy_agreed"
                {...register('privacy_policy_agreed')}
                className="mt-1 h-4 w-4 text-primary-600 focus:ring-primary-500 border-neutral-300 rounded"
              />
              <div className="flex-1">
                <label htmlFor="privacy_policy_agreed" className="text-sm font-medium text-neutral-900">
                  I agree to the Privacy Policy
                </label>
                <p className="text-xs text-neutral-600 mt-1">
                  We protect your personal and professional information with industry-standard security measures.
                  <a href="/privacy" target="_blank" className="text-primary-600 hover:text-primary-700 ml-1">
                    Read privacy policy →
                  </a>
                </p>
                {errors.privacy_policy_agreed && (
                  <p className="text-xs text-red-600 mt-1">{errors.privacy_policy_agreed.message}</p>
                )}
              </div>
            </div>

            {/* Lawyer Status Confirmation */}
            <div className="flex items-start space-x-3">
              <input
                type="checkbox"
                id="lawyer_status_confirmed"
                {...register('lawyer_status_confirmed')}
                className="mt-1 h-4 w-4 text-primary-600 focus:ring-primary-500 border-neutral-300 rounded"
              />
              <div className="flex-1">
                <label htmlFor="lawyer_status_confirmed" className="text-sm font-medium text-neutral-900">
                  I confirm that I am a licensed lawyer
                </label>
                <p className="text-xs text-neutral-600 mt-1">
                  I am currently licensed to practice law and in good standing with my bar association.
                  I understand that providing false information may result in account termination.
                </p>
                {errors.lawyer_status_confirmed && (
                  <p className="text-xs text-red-600 mt-1">{errors.lawyer_status_confirmed.message}</p>
                )}
              </div>
            </div>

            {/* Verification Requirements */}
            <div className="flex items-start space-x-3">
              <input
                type="checkbox"
                id="verification_requirements_understood"
                {...register('verification_requirements_understood')}
                className="mt-1 h-4 w-4 text-primary-600 focus:ring-primary-500 border-neutral-300 rounded"
              />
              <div className="flex-1">
                <label htmlFor="verification_requirements_understood" className="text-sm font-medium text-neutral-900">
                  I understand the verification requirements
                </label>
                <p className="text-xs text-neutral-600 mt-1">
                  I understand that my credentials will be verified and that this process may take 3-5 business days.
                  I have the required documents ready for upload.
                </p>
                {errors.verification_requirements_understood && (
                  <p className="text-xs text-red-600 mt-1">{errors.verification_requirements_understood.message}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-center pt-6">
          <Button
            type="submit"
            size="lg"
            disabled={!allAgreed || isStarting}
            isLoading={isStarting}
            className="px-8"
          >
            {isStarting ? 'Starting Onboarding...' : 'Start Onboarding Process'}
          </Button>
        </div>
      </form>

      {/* Help Section */}
      <div className="mt-8 text-center">
        <p className="text-sm text-neutral-600">
          Need help? Contact our support team at{' '}
          <a href="mailto:support@legalmatch.com" className="text-primary-600 hover:text-primary-700">
            support@legalmatch.com
          </a>
        </p>
      </div>
    </div>
  );
};