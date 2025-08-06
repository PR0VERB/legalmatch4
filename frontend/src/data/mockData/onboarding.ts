import type { LawyerOnboardingData, VerificationStatus, LawyerAvailability, LawyerDashboardStats, MonthlyEarning, ChartDataPoint } from '../../types';
import { mockPracticeAreas } from './lawyers';

// Mock onboarding data for different stages of completion
export const mockLawyerOnboardingData: LawyerOnboardingData[] = [
  // Completed onboarding (Alexandra Smith)
  {
    basicInfo: {
      firstName: 'Alexandra',
      lastName: 'Smith',
      email: 'alexandra.smith@lawfirm.co.za',
      phone: '+27 11 123 4567'
    },
    professionalDetails: {
      lpcNumber: 'LPC123456789',
      yearsOfExperience: 15,
      firmName: 'Smith & Associates',
      firmAddress: '123 Business District, Sandton, Johannesburg, 2196',
      position: 'Senior Partner'
    },
    practiceAreas: [
      {
        areaId: 'pa-1', // Corporate Law
        expertiseLevel: 'expert'
      },
      {
        areaId: 'pa-8', // Intellectual Property
        expertiseLevel: 'expert'
      }
    ],
    ratesAndAvailability: {
      hourlyRate: 2500,
      consultationFee: 750,
      minimumSessionDuration: 60,
      initialAvailability: [
        {
          date: '2024-06-10',
          slots: [
            { start: '09:00', end: '10:00', available: true },
            { start: '10:00', end: '11:00', available: true },
            { start: '14:00', end: '15:00', available: true },
            { start: '15:00', end: '16:00', available: true }
          ]
        },
        {
          date: '2024-06-11',
          slots: [
            { start: '09:00', end: '10:00', available: true },
            { start: '11:00', end: '12:00', available: true },
            { start: '14:30', end: '15:30', available: true }
          ]
        }
      ]
    },
    documents: {
      lpcCertificate: new File([''], 'lpc-certificate.pdf', { type: 'application/pdf' }),
      idDocument: new File([''], 'id-document.pdf', { type: 'application/pdf' }),
      qualifications: [
        new File([''], 'llb-degree.pdf', { type: 'application/pdf' }),
        new File([''], 'llm-corporate.pdf', { type: 'application/pdf' })
      ],
      additionalCertifications: [
        new File([''], 'notary-certificate.pdf', { type: 'application/pdf' })
      ]
    },
    profileReview: {
      bio: 'Experienced corporate lawyer with over 15 years specializing in mergers & acquisitions and intellectual property law. I help businesses navigate complex legal challenges with practical, results-driven solutions.',
      specializations: ['Mergers & Acquisitions', 'Intellectual Property', 'Corporate Governance', 'Commercial Contracts'],
      languages: ['English', 'Afrikaans'],
      acceptTerms: true
    }
  },

  // In-progress onboarding (New lawyer)
  {
    basicInfo: {
      firstName: 'Sipho',
      lastName: 'Ndlovu',
      email: 'sipho.ndlovu@legal.co.za',
      phone: '+27 31 987 6543'
    },
    professionalDetails: {
      lpcNumber: 'LPC987654321',
      yearsOfExperience: 3,
      firmName: 'Ndlovu Legal Services',
      firmAddress: '45 Victoria Street, Durban, 4001',
      position: 'Associate'
    },
    practiceAreas: [
      {
        areaId: 'pa-1', // Corporate Law
        expertiseLevel: 'intermediate'
      },
      {
        areaId: 'pa-5', // Employment Law
        expertiseLevel: 'beginner'
      }
    ],
    ratesAndAvailability: {
      hourlyRate: 1800,
      consultationFee: 500,
      minimumSessionDuration: 45,
      initialAvailability: [
        {
          date: '2024-06-10',
          slots: [
            { start: '08:00', end: '09:00', available: true },
            { start: '09:00', end: '10:00', available: true },
            { start: '13:00', end: '14:00', available: true }
          ]
        }
      ]
    },
    documents: {
      lpcCertificate: new File([''], 'lpc-certificate-sipho.pdf', { type: 'application/pdf' }),
      idDocument: new File([''], 'id-document-sipho.pdf', { type: 'application/pdf' }),
      qualifications: [
        new File([''], 'llb-degree-sipho.pdf', { type: 'application/pdf' })
      ]
    },
    profileReview: {
      bio: 'Dedicated legal professional with a focus on corporate and employment law. I am committed to providing quality legal services to help clients achieve their business objectives.',
      specializations: ['Corporate Law', 'Employment Law', 'Contract Negotiation'],
      languages: ['English', 'Zulu', 'Afrikaans'],
      acceptTerms: true
    }
  },

  // Partial onboarding (Missing documents)
  {
    basicInfo: {
      firstName: 'Lerato',
      lastName: 'Mokoena',
      email: 'lerato.mokoena@attorneys.co.za',
      phone: '+27 12 555 7890'
    },
    professionalDetails: {
      lpcNumber: 'LPC456789123',
      yearsOfExperience: 7,
      firmName: 'Mokoena & Partners',
      firmAddress: '78 Church Street, Pretoria, 0002',
      position: 'Partner'
    },
    practiceAreas: [
      {
        areaId: 'pa-2', // Family Law
        expertiseLevel: 'expert'
      },
      {
        areaId: 'pa-7', // Immigration Law
        expertiseLevel: 'intermediate'
      }
    ],
    ratesAndAvailability: {
      hourlyRate: 2000,
      consultationFee: 600,
      minimumSessionDuration: 60,
      initialAvailability: []
    },
    documents: {
      lpcCertificate: new File([''], 'lpc-certificate-lerato.pdf', { type: 'application/pdf' }),
      idDocument: new File([''], 'id-document-lerato.pdf', { type: 'application/pdf' }),
      qualifications: []
    },
    profileReview: {
      bio: '',
      specializations: [],
      languages: [],
      acceptTerms: false
    }
  }
];

// Mock verification statuses
export const mockVerificationStatuses: Record<string, VerificationStatus> = {
  'lawyer-1': {
    overall: 'verified',
    documents: {
      lpcCertificate: 'approved',
      idDocument: 'approved',
      qualifications: 'approved'
    },
    profileReview: 'approved',
    canAcceptClients: true
  },
  'lawyer-2': {
    overall: 'verified',
    documents: {
      lpcCertificate: 'approved',
      idDocument: 'approved',
      qualifications: 'approved'
    },
    profileReview: 'approved',
    canAcceptClients: true
  },
  'lawyer-3': {
    overall: 'verified',
    documents: {
      lpcCertificate: 'approved',
      idDocument: 'approved',
      qualifications: 'approved'
    },
    profileReview: 'approved',
    canAcceptClients: true
  },
  'lawyer-4': {
    overall: 'verified',
    documents: {
      lpcCertificate: 'approved',
      idDocument: 'approved',
      qualifications: 'approved'
    },
    profileReview: 'approved',
    canAcceptClients: true
  },
  'lawyer-5': {
    overall: 'verified',
    documents: {
      lpcCertificate: 'approved',
      idDocument: 'approved',
      qualifications: 'approved'
    },
    profileReview: 'approved',
    canAcceptClients: true
  },
  'lawyer-6': {
    overall: 'verified',
    documents: {
      lpcCertificate: 'approved',
      idDocument: 'approved',
      qualifications: 'approved'
    },
    profileReview: 'approved',
    canAcceptClients: true
  },
  'lawyer-7': {
    overall: 'verified',
    documents: {
      lpcCertificate: 'approved',
      idDocument: 'approved',
      qualifications: 'approved'
    },
    profileReview: 'approved',
    canAcceptClients: true
  },
  'lawyer-8': {
    overall: 'partial',
    documents: {
      lpcCertificate: 'pending',
      idDocument: 'pending',
      qualifications: 'rejected'
    },
    profileReview: 'pending',
    canAcceptClients: false
  },
  'lawyer-new-1': {
    overall: 'pending',
    documents: {
      lpcCertificate: 'approved',
      idDocument: 'approved',
      qualifications: 'pending'
    },
    profileReview: 'pending',
    canAcceptClients: false
  },
  'lawyer-new-2': {
    overall: 'pending',
    documents: {
      lpcCertificate: 'pending',
      idDocument: 'pending',
      qualifications: 'pending'
    },
    profileReview: 'pending',
    canAcceptClients: false
  }
};

// Mock lawyer availability schedules
export const mockLawyerAvailability: Record<string, LawyerAvailability[]> = {
  'lawyer-1': [
    {
      id: 'avail-1-1',
      lawyerId: 'lawyer-1',
      dayOfWeek: 1, // Monday
      startTime: '09:00',
      endTime: '17:00',
      isRecurring: true,
      isActive: true
    },
    {
      id: 'avail-1-2',
      lawyerId: 'lawyer-1',
      dayOfWeek: 2, // Tuesday
      startTime: '09:00',
      endTime: '17:00',
      isRecurring: true,
      isActive: true
    },
    {
      id: 'avail-1-3',
      lawyerId: 'lawyer-1',
      dayOfWeek: 3, // Wednesday
      startTime: '09:00',
      endTime: '17:00',
      isRecurring: true,
      isActive: true
    },
    {
      id: 'avail-1-4',
      lawyerId: 'lawyer-1',
      dayOfWeek: 4, // Thursday
      startTime: '09:00',
      endTime: '17:00',
      isRecurring: true,
      isActive: true
    },
    {
      id: 'avail-1-5',
      lawyerId: 'lawyer-1',
      dayOfWeek: 5, // Friday
      startTime: '09:00',
      endTime: '15:00',
      isRecurring: true,
      isActive: true
    }
  ],
  'lawyer-2': [
    {
      id: 'avail-2-1',
      lawyerId: 'lawyer-2',
      dayOfWeek: 1,
      startTime: '08:30',
      endTime: '16:30',
      isRecurring: true,
      isActive: true
    },
    {
      id: 'avail-2-2',
      lawyerId: 'lawyer-2',
      dayOfWeek: 2,
      startTime: '08:30',
      endTime: '16:30',
      isRecurring: true,
      isActive: true
    },
    {
      id: 'avail-2-3',
      lawyerId: 'lawyer-2',
      dayOfWeek: 3,
      startTime: '08:30',
      endTime: '16:30',
      isRecurring: true,
      isActive: true
    },
    {
      id: 'avail-2-4',
      lawyerId: 'lawyer-2',
      dayOfWeek: 4,
      startTime: '08:30',
      endTime: '16:30',
      isRecurring: true,
      isActive: true
    },
    {
      id: 'avail-2-5',
      lawyerId: 'lawyer-2',
      dayOfWeek: 5,
      startTime: '08:30',
      endTime: '14:00',
      isRecurring: true,
      isActive: true
    }
  ]
};

// Mock dashboard statistics for lawyers
export const mockLawyerDashboardStats: Record<string, LawyerDashboardStats> = {
  'lawyer-1': {
    totalEarnings: 15750,
    monthlyEarnings: 3250,
    totalConsultations: 21,
    monthlyConsultations: 4,
    averageRating: 4.8,
    responseTime: 45,
    upcomingConsultations: [], // Would be populated from consultations
    recentMessages: [], // Would be populated from messages
    pendingReviews: 2,
    conversionRate: 85,
    chartData: {
      earnings: [
        { date: '2024-01', value: 2800 },
        { date: '2024-02', value: 3200 },
        { date: '2024-03', value: 2950 },
        { date: '2024-04', value: 3550 },
        { date: '2024-05', value: 3250 }
      ],
      consultations: [
        { date: '2024-01', value: 4 },
        { date: '2024-02', value: 5 },
        { date: '2024-03', value: 4 },
        { date: '2024-04', value: 5 },
        { date: '2024-05', value: 4 }
      ]
    }
  },
  'lawyer-2': {
    totalEarnings: 12400,
    monthlyEarnings: 2650,
    totalConsultations: 19,
    monthlyConsultations: 4,
    averageRating: 4.9,
    responseTime: 30,
    upcomingConsultations: [],
    recentMessages: [],
    pendingReviews: 1,
    conversionRate: 92,
    chartData: {
      earnings: [
        { date: '2024-01', value: 2200 },
        { date: '2024-02', value: 2800 },
        { date: '2024-03', value: 2400 },
        { date: '2024-04', value: 2350 },
        { date: '2024-05', value: 2650 }
      ],
      consultations: [
        { date: '2024-01', value: 3 },
        { date: '2024-02', value: 4 },
        { date: '2024-03', value: 4 },
        { date: '2024-04', value: 4 },
        { date: '2024-05', value: 4 }
      ]
    }
  },
  'lawyer-3': {
    totalEarnings: 8900,
    monthlyEarnings: 1850,
    totalConsultations: 18,
    monthlyConsultations: 3,
    averageRating: 4.7,
    responseTime: 60,
    upcomingConsultations: [],
    recentMessages: [],
    pendingReviews: 3,
    conversionRate: 78,
    chartData: {
      earnings: [
        { date: '2024-01', value: 1500 },
        { date: '2024-02', value: 1800 },
        { date: '2024-03', value: 1750 },
        { date: '2024-04', value: 2000 },
        { date: '2024-05', value: 1850 }
      ],
      consultations: [
        { date: '2024-01', value: 3 },
        { date: '2024-02', value: 4 },
        { date: '2024-03', value: 3 },
        { date: '2024-04', value: 4 },
        { date: '2024-05', value: 3 }
      ]
    }
  }
};

// Mock monthly earnings data
export const mockMonthlyEarnings: Record<string, MonthlyEarning[]> = {
  'lawyer-1': [
    { month: '2024-01', earnings: 2800, consultations: 4, averageRate: 700 },
    { month: '2024-02', earnings: 3200, consultations: 5, averageRate: 640 },
    { month: '2024-03', earnings: 2950, consultations: 4, averageRate: 737.50 },
    { month: '2024-04', earnings: 3550, consultations: 5, averageRate: 710 },
    { month: '2024-05', earnings: 3250, consultations: 4, averageRate: 812.50 }
  ],
  'lawyer-2': [
    { month: '2024-01', earnings: 2200, consultations: 3, averageRate: 733.33 },
    { month: '2024-02', earnings: 2800, consultations: 4, averageRate: 700 },
    { month: '2024-03', earnings: 2400, consultations: 4, averageRate: 600 },
    { month: '2024-04', earnings: 2350, consultations: 4, averageRate: 587.50 },
    { month: '2024-05', earnings: 2650, consultations: 4, averageRate: 662.50 }
  ],
  'lawyer-3': [
    { month: '2024-01', earnings: 1500, consultations: 3, averageRate: 500 },
    { month: '2024-02', earnings: 1800, consultations: 4, averageRate: 450 },
    { month: '2024-03', earnings: 1750, consultations: 3, averageRate: 583.33 },
    { month: '2024-04', earnings: 2000, consultations: 4, averageRate: 500 },
    { month: '2024-05', earnings: 1850, consultations: 3, averageRate: 616.67 }
  ]
};

// Helper functions
export const getOnboardingDataByEmail = (email: string): LawyerOnboardingData | undefined => {
  return mockLawyerOnboardingData.find(data => data.basicInfo.email === email);
};

export const getVerificationStatusByLawyerId = (lawyerId: string): VerificationStatus | undefined => {
  return mockVerificationStatuses[lawyerId];
};

export const getAvailabilityByLawyerId = (lawyerId: string): LawyerAvailability[] => {
  return mockLawyerAvailability[lawyerId] || [];
};

export const getDashboardStatsByLawyerId = (lawyerId: string): LawyerDashboardStats | undefined => {
  return mockLawyerDashboardStats[lawyerId];
};

export const getMonthlyEarningsByLawyerId = (lawyerId: string): MonthlyEarning[] => {
  return mockMonthlyEarnings[lawyerId] || [];
};

export const getVerifiedLawyers = (): string[] => {
  return Object.keys(mockVerificationStatuses).filter(
    lawyerId => mockVerificationStatuses[lawyerId].overall === 'verified'
  );
};

export const getPendingVerificationLawyers = (): string[] => {
  return Object.keys(mockVerificationStatuses).filter(
    lawyerId => mockVerificationStatuses[lawyerId].overall === 'pending'
  );
};

export const getPartiallyVerifiedLawyers = (): string[] => {
  return Object.keys(mockVerificationStatuses).filter(
    lawyerId => mockVerificationStatuses[lawyerId].overall === 'partial'
  );
};

export const getLawyersWhoCanAcceptClients = (): string[] => {
  return Object.keys(mockVerificationStatuses).filter(
    lawyerId => mockVerificationStatuses[lawyerId].canAcceptClients
  );
};

// Onboarding progress calculation
export const calculateOnboardingProgress = (data: LawyerOnboardingData): number => {
  let completedSteps = 0;
  const totalSteps = 6;

  // Step 1: Basic Info
  if (data.basicInfo.firstName && data.basicInfo.lastName && data.basicInfo.email && data.basicInfo.phone) {
    completedSteps++;
  }

  // Step 2: Professional Details
  if (data.professionalDetails.lpcNumber && data.professionalDetails.yearsOfExperience > 0) {
    completedSteps++;
  }

  // Step 3: Practice Areas
  if (data.practiceAreas.length > 0) {
    completedSteps++;
  }

  // Step 4: Rates & Availability
  if (data.ratesAndAvailability.hourlyRate > 0 && data.ratesAndAvailability.consultationFee > 0) {
    completedSteps++;
  }

  // Step 5: Documents
  if (data.documents.lpcCertificate && data.documents.idDocument && data.documents.qualifications.length > 0) {
    completedSteps++;
  }

  // Step 6: Profile Review
  if (data.profileReview.bio && data.profileReview.acceptTerms) {
    completedSteps++;
  }

  return Math.round((completedSteps / totalSteps) * 100);
};

// Mock onboarding step validation
export const validateOnboardingStep = (step: number, data: LawyerOnboardingData): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];

  switch (step) {
    case 1: // Basic Info
      if (!data.basicInfo.firstName) errors.push('First name is required');
      if (!data.basicInfo.lastName) errors.push('Last name is required');
      if (!data.basicInfo.email) errors.push('Email is required');
      if (!data.basicInfo.phone) errors.push('Phone number is required');
      break;

    case 2: // Professional Details
      if (!data.professionalDetails.lpcNumber) errors.push('LPC number is required');
      if (data.professionalDetails.yearsOfExperience < 0) errors.push('Years of experience must be positive');
      break;

    case 3: // Practice Areas
      if (data.practiceAreas.length === 0) errors.push('At least one practice area is required');
      break;

    case 4: // Rates & Availability
      if (data.ratesAndAvailability.hourlyRate <= 0) errors.push('Hourly rate must be greater than 0');
      if (data.ratesAndAvailability.consultationFee <= 0) errors.push('Consultation fee must be greater than 0');
      break;

    case 5: // Documents
      if (!data.documents.lpcCertificate) errors.push('LPC certificate is required');
      if (!data.documents.idDocument) errors.push('ID document is required');
      if (data.documents.qualifications.length === 0) errors.push('At least one qualification document is required');
      break;

    case 6: // Profile Review
      if (!data.profileReview.bio || data.profileReview.bio.length < 50) {
        errors.push('Bio must be at least 50 characters long');
      }
      if (!data.profileReview.acceptTerms) errors.push('You must accept the terms and conditions');
      break;
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

// Generate chart data for dashboard
export const generateChartData = (lawyerId: string, type: 'earnings' | 'consultations'): ChartDataPoint[] => {
  const stats = mockLawyerDashboardStats[lawyerId];
  if (!stats) return [];

  return stats.chartData[type];
};

// Mock onboarding completion
export const completeOnboarding = (data: LawyerOnboardingData): { success: boolean; lawyerId?: string; message: string } => {
  const progress = calculateOnboardingProgress(data);
  
  if (progress < 100) {
    return {
      success: false,
      message: 'Please complete all onboarding steps before submitting.'
    };
  }

  // Generate a new lawyer ID
  const lawyerId = `lawyer-${Date.now()}`;
  
  // In a real application, this would save to the database
  return {
    success: true,
    lawyerId,
    message: 'Onboarding completed successfully! Your application is now under review.'
  };
};