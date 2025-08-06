import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { 
  ChevronLeft, 
  ChevronRight, 
  Check, 
  Upload, 
  User, 
  Briefcase, 
  Scale, 
  DollarSign, 
  FileText, 
  Eye 
} from 'lucide-react';
import { apiService } from '../../services/api';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { toast } from 'react-hot-toast';
import { useDropzone } from 'react-dropzone';
import type { LawyerOnboardingData } from '../../types';

// Validation schemas for each step
const step1Schema = z.object({
  firstName: z.string().min(2, 'First name is required'),
  lastName: z.string().min(2, 'Last name is required'),
  email: z.string().email('Valid email is required'),
  phone: z.string().min(10, 'Valid phone number is required'),
});

const step2Schema = z.object({
  lpcNumber: z.string().min(1, 'LPC number is required'),
  yearsOfExperience: z.number().min(0, 'Years of experience is required'),
  firmName: z.string().optional(),
  firmAddress: z.string().optional(),
  position: z.string().optional(),
});

const step3Schema = z.object({
  practiceAreas: z.array(z.object({
    areaId: z.string(),
    expertiseLevel: z.enum(['beginner', 'intermediate', 'expert']),
  })).min(1, 'Select at least one practice area'),
});

const step4Schema = z.object({
  hourlyRate: z.number().min(300, 'Minimum rate is R300').max(2000, 'Maximum rate is R2000'),
  consultationFee: z.number().min(100, 'Minimum consultation fee is R100'),
  minimumSessionDuration: z.number().min(30, 'Minimum session duration is 30 minutes'),
});

const step6Schema = z.object({
  bio: z.string().min(100, 'Bio must be at least 100 characters'),
  specializations: z.array(z.string()).min(1, 'Add at least one specialization'),
  languages: z.array(z.string()).min(1, 'Select at least one language'),
  acceptTerms: z.boolean().refine(val => val === true, 'You must accept the terms'),
});

const practiceAreas = [
  { id: '1', name: 'Corporate Law', description: 'Business and commercial law' },
  { id: '2', name: 'Criminal Law', description: 'Criminal defense and prosecution' },
  { id: '3', name: 'Family Law', description: 'Divorce, custody, and family matters' },
  { id: '4', name: 'Property Law', description: 'Real estate and property transactions' },
  { id: '5', name: 'Labour Law', description: 'Employment and workplace issues' },
  { id: '6', name: 'Personal Injury', description: 'Accident and injury claims' },
  { id: '7', name: 'Immigration Law', description: 'Visa and immigration matters' },
  { id: '8', name: 'Intellectual Property', description: 'Patents, trademarks, and IP' },
  { id: '9', name: 'Tax Law', description: 'Tax planning and disputes' },
  { id: '10', name: 'Constitutional Law', description: 'Constitutional and human rights' },
  { id: '11', name: 'Environmental Law', description: 'Environmental regulations and compliance' },
  { id: '12', name: 'Banking Law', description: 'Financial services and banking' },
];

const languages = [
  'English', 'Afrikaans', 'Zulu', 'Xhosa', 'Sotho', 'Tswana', 
  'Venda', 'Tsonga', 'Ndebele', 'Swati', 'Portuguese', 'French'
];

const LawyerOnboardingPage: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [onboardingData, setOnboardingData] = useState<Partial<LawyerOnboardingData>>({});
  // Mock lawyer data for demo purposes
  const lawyer = { id: 'demo-lawyer-1', lawyerId: 'demo-lawyer-1' };
  const refreshProfile = () => Promise.resolve();
  const navigate = useNavigate();

  const totalSteps = 6;

  const nextStep = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleStepSubmit = async (stepData: any) => {
    const updatedData = { ...onboardingData };
    
    switch (currentStep) {
      case 1:
        updatedData.basicInfo = stepData;
        break;
      case 2:
        updatedData.professionalDetails = stepData;
        break;
      case 3:
        updatedData.practiceAreas = stepData.practiceAreas;
        break;
      case 4:
        updatedData.ratesAndAvailability = {
          ...stepData,
          initialAvailability: [], // Will be set later
        };
        break;
      case 5:
        updatedData.documents = stepData;
        break;
      case 6:
        updatedData.profileReview = stepData;
        break;
    }

    setOnboardingData(updatedData);

    if (currentStep === totalSteps) {
      // Complete onboarding
      try {
        setIsLoading(true);
        await apiService.completeOnboarding(updatedData as LawyerOnboardingData);
        await refreshProfile();
        toast.success('Onboarding completed successfully!');
        navigate('/lawyer/dashboard');
      } catch (error: any) {
        toast.error(error.response?.data?.message || 'Failed to complete onboarding');
      } finally {
        setIsLoading(false);
      }
    } else {
      nextStep();
    }
  };

  const renderProgressBar = () => (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold text-neutral-900">Complete Your Profile</h2>
        <span className="text-sm text-neutral-500">Step {currentStep} of {totalSteps}</span>
      </div>
      <div className="w-full bg-neutral-200 rounded-full h-2">
        <div 
          className="bg-primary-500 h-2 rounded-full transition-all duration-300"
          style={{ width: `${(currentStep / totalSteps) * 100}%` }}
        />
      </div>
    </div>
  );

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return <Step1 onSubmit={handleStepSubmit} initialData={onboardingData.basicInfo} />;
      case 2:
        return <Step2 onSubmit={handleStepSubmit} initialData={onboardingData.professionalDetails} />;
      case 3:
        return <Step3 onSubmit={handleStepSubmit} initialData={onboardingData.practiceAreas} />;
      case 4:
        return <Step4 onSubmit={handleStepSubmit} initialData={onboardingData.ratesAndAvailability} />;
      case 5:
        return <Step5 onSubmit={handleStepSubmit} initialData={onboardingData.documents} />;
      case 6:
        return <Step6 onSubmit={handleStepSubmit} initialData={onboardingData.profileReview} isLoading={isLoading} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        {renderProgressBar()}
        <div className="bg-white rounded-xl shadow-lg p-8">
          {renderStep()}
        </div>
      </div>
    </div>
  );
};

// Step 1: Basic Information
const Step1: React.FC<{ onSubmit: (data: any) => void; initialData?: any }> = ({ onSubmit, initialData }) => {
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(step1Schema),
    defaultValues: initialData || {},
  });

  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <User className="w-8 h-8 text-primary-600" />
        </div>
        <h3 className="text-xl font-semibold text-neutral-900">Basic Information</h3>
        <p className="text-neutral-600 mt-2">Let's start with your basic details</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="First Name"
            placeholder="John"
            error={errors.firstName?.message as string}
            {...register('firstName')}
          />
          <Input
            label="Last Name"
            placeholder="Doe"
            error={errors.lastName?.message as string}
            {...register('lastName')}
          />
        </div>

        <Input
          label="Email Address"
          type="email"
          placeholder="john.doe@lawfirm.com"
          error={errors.email?.message as string}
          {...register('email')}
        />

        <Input
          label="Phone Number"
          type="tel"
          placeholder="+27 12 345 6789"
          error={errors.phone?.message as string}
          {...register('phone')}
        />

        <div className="flex justify-end pt-4">
          <Button type="submit" rightIcon={<ChevronRight className="w-4 h-4" />}>
            Continue
          </Button>
        </div>
      </form>
    </div>
  );
};

// Step 2: Professional Details
const Step2: React.FC<{ onSubmit: (data: any) => void; initialData?: any }> = ({ onSubmit, initialData }) => {
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(step2Schema),
    defaultValues: initialData || {},
  });

  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Briefcase className="w-8 h-8 text-primary-600" />
        </div>
        <h3 className="text-xl font-semibold text-neutral-900">Professional Details</h3>
        <p className="text-neutral-600 mt-2">Tell us about your legal practice</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="LPC Registration Number"
          placeholder="Enter your LPC number"
          error={errors.lpcNumber?.message as string}
          {...register('lpcNumber')}
        />

        <Input
          label="Years of Experience"
          type="number"
          placeholder="5"
          error={errors.yearsOfExperience?.message as string}
          {...register('yearsOfExperience', { valueAsNumber: true })}
        />

        <Input
          label="Law Firm Name (Optional)"
          placeholder="ABC Legal Services"
          error={errors.firmName?.message as string}
          {...register('firmName')}
        />

        <Input
          label="Firm Address (Optional)"
          placeholder="123 Legal Street, Cape Town"
          error={errors.firmAddress?.message as string}
          {...register('firmAddress')}
        />

        <Input
          label="Position (Optional)"
          placeholder="Senior Partner"
          error={errors.position?.message as string}
          {...register('position')}
        />

        <div className="flex justify-between pt-4">
          <Button variant="outline" onClick={() => window.history.back()}>
            <ChevronLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <Button type="submit" rightIcon={<ChevronRight className="w-4 h-4" />}>
            Continue
          </Button>
        </div>
      </form>
    </div>
  );
};

// Step 3: Practice Areas
const Step3: React.FC<{ onSubmit: (data: any) => void; initialData?: any }> = ({ onSubmit, initialData }) => {
  const [selectedAreas, setSelectedAreas] = useState<Array<{areaId: string, expertiseLevel: string}>>(
    initialData || []
  );

  const handleAreaToggle = (areaId: string) => {
    const existing = selectedAreas.find(area => area.areaId === areaId);
    if (existing) {
      setSelectedAreas(selectedAreas.filter(area => area.areaId !== areaId));
    } else {
      setSelectedAreas([...selectedAreas, { areaId, expertiseLevel: 'intermediate' }]);
    }
  };

  const handleExpertiseChange = (areaId: string, level: string) => {
    setSelectedAreas(selectedAreas.map(area => 
      area.areaId === areaId ? { ...area, expertiseLevel: level } : area
    ));
  };

  const handleSubmit = () => {
    if (selectedAreas.length === 0) {
      toast.error('Please select at least one practice area');
      return;
    }
    onSubmit({ practiceAreas: selectedAreas });
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Scale className="w-8 h-8 text-primary-600" />
        </div>
        <h3 className="text-xl font-semibold text-neutral-900">Practice Areas</h3>
        <p className="text-neutral-600 mt-2">Select your areas of expertise</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {practiceAreas.map((area) => {
          const isSelected = selectedAreas.some(selected => selected.areaId === area.id);
          const selectedArea = selectedAreas.find(selected => selected.areaId === area.id);

          return (
            <div
              key={area.id}
              className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                isSelected ? 'border-primary-500 bg-primary-50' : 'border-neutral-200 hover:border-neutral-300'
              }`}
              onClick={() => handleAreaToggle(area.id)}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h4 className="font-medium text-neutral-900">{area.name}</h4>
                  <p className="text-sm text-neutral-600 mt-1">{area.description}</p>
                </div>
                {isSelected && (
                  <Check className="w-5 h-5 text-primary-600 ml-2" />
                )}
              </div>

              {isSelected && (
                <div className="mt-3 pt-3 border-t border-primary-200">
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Expertise Level
                  </label>
                  <select
                    value={selectedArea?.expertiseLevel || 'intermediate'}
                    onChange={(e) => handleExpertiseChange(area.id, e.target.value)}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-md text-sm"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="expert">Expert</option>
                  </select>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex justify-between pt-4">
        <Button variant="outline" onClick={() => window.history.back()}>
          <ChevronLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <Button onClick={handleSubmit} rightIcon={<ChevronRight className="w-4 h-4" />}>
          Continue
        </Button>
      </div>
    </div>
  );
};

// Step 4: Rates & Availability
const Step4: React.FC<{ onSubmit: (data: any) => void; initialData?: any }> = ({ onSubmit, initialData }) => {
  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    resolver: zodResolver(step4Schema),
    defaultValues: initialData || { hourlyRate: 500, consultationFee: 200, minimumSessionDuration: 60 },
  });

  const hourlyRate = watch('hourlyRate');

  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <DollarSign className="w-8 h-8 text-primary-600" />
        </div>
        <h3 className="text-xl font-semibold text-neutral-900">Rates & Availability</h3>
        <p className="text-neutral-600 mt-2">Set your consultation rates</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-2">
            Hourly Rate: R{hourlyRate || 500}
          </label>
          <input
            type="range"
            min="300"
            max="2000"
            step="50"
            className="w-full h-2 bg-neutral-200 rounded-lg appearance-none cursor-pointer"
            {...register('hourlyRate', { valueAsNumber: true })}
          />
          <div className="flex justify-between text-xs text-neutral-500 mt-1">
            <span>R300</span>
            <span>R2000</span>
          </div>
          {errors.hourlyRate && (
            <p className="text-sm text-red-600 mt-1">{errors.hourlyRate.message as string}</p>
          )}
        </div>

        <Input
          label="Initial Consultation Fee"
          type="number"
          placeholder="200"
          error={errors.consultationFee?.message as string}
          {...register('consultationFee', { valueAsNumber: true })}
        />

        <Input
          label="Minimum Session Duration (minutes)"
          type="number"
          placeholder="60"
          error={errors.minimumSessionDuration?.message as string}
          {...register('minimumSessionDuration', { valueAsNumber: true })}
        />

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="font-medium text-blue-900 mb-2">Rate Guidelines</h4>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Rates between R300-R2000 per hour are recommended</li>
            <li>• You can adjust rates later based on demand</li>
            <li>• Initial consultation fees help filter serious clients</li>
          </ul>
        </div>

        <div className="flex justify-between pt-4">
          <Button variant="outline" onClick={() => window.history.back()}>
            <ChevronLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <Button type="submit" rightIcon={<ChevronRight className="w-4 h-4" />}>
            Continue
          </Button>
        </div>
      </form>
    </div>
  );
};

// Step 5: Document Upload
const Step5: React.FC<{ onSubmit: (data: any) => void; initialData?: any }> = ({ onSubmit, initialData }) => {
  const [documents, setDocuments] = useState<{
    lpcCertificate?: File;
    idDocument?: File;
    qualifications: File[];
  }>({ qualifications: [] });

  // Individual dropzone hooks - moved to component level to fix React Hook rules
  const lpcDropzone = useDropzone({
    accept: {
      'application/pdf': ['.pdf'],
      'image/*': ['.png', '.jpg', '.jpeg'],
    },
    multiple: false,
    onDrop: (acceptedFiles) => {
      setDocuments(prev => ({ ...prev, lpcCertificate: acceptedFiles[0] }));
    },
  });

  const idDropzone = useDropzone({
    accept: {
      'application/pdf': ['.pdf'],
      'image/*': ['.png', '.jpg', '.jpeg'],
    },
    multiple: false,
    onDrop: (acceptedFiles) => {
      setDocuments(prev => ({ ...prev, idDocument: acceptedFiles[0] }));
    },
  });

  const qualDropzone = useDropzone({
    accept: {
      'application/pdf': ['.pdf'],
      'image/*': ['.png', '.jpg', '.jpeg'],
    },
    multiple: true,
    onDrop: (acceptedFiles) => {
      setDocuments(prev => ({
        ...prev,
        qualifications: [...(prev.qualifications || []), ...acceptedFiles]
      }));
    },
  });

  const handleSubmit = () => {
    if (!documents.lpcCertificate || !documents.idDocument) {
      toast.error('Please upload all required documents');
      return;
    }
    onSubmit(documents);
  };

  const renderDropzone = (dropzone: any, title: string, file?: File, files?: File[]) => (
    <div
      {...dropzone.getRootProps()}
      className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${
        dropzone.isDragActive ? 'border-primary-500 bg-primary-50' : 'border-neutral-300 hover:border-neutral-400'
      }`}
    >
      <input {...dropzone.getInputProps()} />
      <Upload className="w-8 h-8 text-neutral-400 mx-auto mb-2" />
      <p className="text-sm font-medium text-neutral-900">{title}</p>
      <p className="text-xs text-neutral-500 mt-1">PDF, PNG, JPG up to 10MB</p>
      
      {file && (
        <div className="mt-2 text-sm text-green-600">
          ✓ {file.name}
        </div>
      )}
      
      {files && files.length > 0 && (
        <div className="mt-2 space-y-1">
          {files.map((f, index) => (
            <div key={index} className="text-sm text-green-600">
              ✓ {f.name}
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <FileText className="w-8 h-8 text-primary-600" />
        </div>
        <h3 className="text-xl font-semibold text-neutral-900">Upload Documents</h3>
        <p className="text-neutral-600 mt-2">Upload your verification documents</p>
      </div>

      <div className="space-y-4">
        {renderDropzone(lpcDropzone, 'LPC Certificate *', documents.lpcCertificate)}
        {renderDropzone(idDropzone, 'ID Document *', documents.idDocument)}
        {renderDropzone(qualDropzone, 'Qualifications (Optional)', undefined, documents.qualifications)}
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
        <h4 className="font-medium text-amber-900 mb-2">Document Requirements</h4>
        <ul className="text-sm text-amber-800 space-y-1">
          <li>• All documents must be clear and legible</li>
          <li>• LPC certificate must be current and valid</li>
          <li>• ID document must match your registration details</li>
          <li>• Documents will be verified within 2-3 business days</li>
        </ul>
      </div>

      <div className="flex justify-between pt-4">
        <Button variant="outline" onClick={() => window.history.back()}>
          <ChevronLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <Button onClick={handleSubmit} rightIcon={<ChevronRight className="w-4 h-4" />}>
          Continue
        </Button>
      </div>
    </div>
  );
};

// Step 6: Profile Review
const Step6: React.FC<{ onSubmit: (data: any) => void; initialData?: any; isLoading: boolean }> = ({ 
  onSubmit, 
  initialData, 
  isLoading 
}) => {
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>(initialData?.languages || []);
  const [specializations, setSpecializations] = useState<string[]>(initialData?.specializations || []);
  const [newSpecialization, setNewSpecialization] = useState('');

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(step6Schema),
    defaultValues: initialData || {},
  });

  const addSpecialization = () => {
    if (newSpecialization.trim() && !specializations.includes(newSpecialization.trim())) {
      setSpecializations([...specializations, newSpecialization.trim()]);
      setNewSpecialization('');
    }
  };

  const removeSpecialization = (spec: string) => {
    setSpecializations(specializations.filter(s => s !== spec));
  };

  const handleLanguageToggle = (language: string) => {
    if (selectedLanguages.includes(language)) {
      setSelectedLanguages(selectedLanguages.filter(l => l !== language));
    } else {
      setSelectedLanguages([...selectedLanguages, language]);
    }
  };

  const handleFormSubmit = (data: any) => {
    onSubmit({
      ...data,
      languages: selectedLanguages,
      specializations,
    });
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Eye className="w-8 h-8 text-primary-600" />
        </div>
        <h3 className="text-xl font-semibold text-neutral-900">Profile Review</h3>
        <p className="text-neutral-600 mt-2">Complete your professional profile</p>
      </div>

      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-2">
            Professional Bio *
          </label>
          <textarea
            rows={4}
            className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
            placeholder="Tell clients about your experience, approach, and what makes you unique..."
            {...register('bio')}
          />
          {errors.bio && (
            <p className="text-sm text-red-600 mt-1">{errors.bio.message as string}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-2">
            Specializations *
          </label>
          <div className="flex space-x-2 mb-2">
            <input
              type="text"
              value={newSpecialization}
              onChange={(e) => setNewSpecialization(e.target.value)}
              placeholder="Add a specialization"
              className="flex-1 px-3 py-2 border border-neutral-300 rounded-md"
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSpecialization())}
            />
            <Button type="button" onClick={addSpecialization}>Add</Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {specializations.map((spec) => (
              <span
                key={spec}
                className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-primary-100 text-primary-800"
              >
                {spec}
                <button
                  type="button"
                  onClick={() => removeSpecialization(spec)}
                  className="ml-2 text-primary-600 hover:text-primary-800"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-2">
            Languages *
          </label>
          <div className="grid grid-cols-3 gap-2">
            {languages.map((language) => (
              <label key={language} className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={selectedLanguages.includes(language)}
                  onChange={() => handleLanguageToggle(language)}
                  className="rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
                />
                <span className="text-sm text-neutral-700">{language}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="flex items-start">
          <input
            type="checkbox"
            className="mt-1 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
            {...register('acceptTerms')}
          />
          <div className="ml-3 text-sm">
            <label className="text-neutral-700">
              I agree to the{' '}
              <a href="/terms" className="text-primary-600 hover:text-primary-500">
                Terms of Service
              </a>{' '}
              and{' '}
              <a href="/privacy" className="text-primary-600 hover:text-primary-500">
                Privacy Policy
              </a>
            </label>
            {errors.acceptTerms && (
              <p className="text-sm text-red-600 mt-1">{errors.acceptTerms.message as string}</p>
            )}
          </div>
        </div>

        <div className="flex justify-between pt-4">
          <Button variant="outline" onClick={() => window.history.back()}>
            <ChevronLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <Button
            type="submit"
            disabled={isLoading}
            leftIcon={isLoading ? <LoadingSpinner size="sm" /> : <Check className="w-4 h-4" />}
          >
            {isLoading ? 'Completing...' : 'Complete Onboarding'}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default LawyerOnboardingPage;