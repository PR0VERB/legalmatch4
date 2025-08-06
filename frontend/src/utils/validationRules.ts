import { z } from 'zod';

// Common validation patterns
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PHONE_REGEX = /^\+?[\d\s\-\(\)]{10,}$/;
export const PROFESSIONAL_EMAIL_DOMAINS = [
  'gmail.com', 'outlook.com', 'yahoo.com', 'hotmail.com',
  'law.com', 'lawfirm.com', 'attorney.com', 'legal.com'
];

// US State codes for validation
export const US_STATES = [
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
  'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
  'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
  'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
  'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY'
];

// Bar number patterns by state
export const BAR_NUMBER_PATTERNS: Record<string, RegExp> = {
  'CA': /^\d{6}$/,
  'NY': /^\d{7}$/,
  'TX': /^\d{8}$/,
  'FL': /^\d{7}$/,
  'IL': /^\d{7}$/,
  // Add more state-specific patterns as needed
};

// Professional email validation
export const validateProfessionalEmail = (email: string): boolean => {
  if (!EMAIL_REGEX.test(email)) return false;
  
  const domain = email.split('@')[1]?.toLowerCase();
  if (!domain) return false;
  
  // Allow common professional domains and law firm domains
  const isCommonDomain = PROFESSIONAL_EMAIL_DOMAINS.includes(domain);
  const isLawDomain = domain.includes('law') || domain.includes('legal') || domain.includes('attorney');
  
  return isCommonDomain || isLawDomain;
};

// Bar number validation by state
export const validateBarNumber = (barNumber: string, state: string): boolean => {
  const pattern = BAR_NUMBER_PATTERNS[state.toUpperCase()];
  if (pattern) {
    return pattern.test(barNumber);
  }
  // Default validation for states without specific patterns
  return /^\d{5,8}$/.test(barNumber);
};

// Date validation helpers
export const validatePastDate = (date: string): boolean => {
  const inputDate = new Date(date);
  const today = new Date();
  return inputDate <= today;
};

export const validateDateRange = (startDate: string, endDate: string): boolean => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  return start <= end;
};

// Experience validation
export const validateExperienceConsistency = (
  graduationYear: number,
  admissionDate: string,
  totalYearsExperience: number
): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];
  const admission = new Date(admissionDate);
  const admissionYear = admission.getFullYear();
  const currentYear = new Date().getFullYear();
  
  // Graduation should be before or same year as admission
  if (graduationYear > admissionYear) {
    errors.push('Graduation year cannot be after bar admission year');
  }
  
  // Experience should not exceed years since admission
  const yearsSinceAdmission = currentYear - admissionYear;
  if (totalYearsExperience > yearsSinceAdmission) {
    errors.push('Years of experience cannot exceed years since bar admission');
  }
  
  // Minimum gap between graduation and admission (usually same year or 1 year later)
  if (admissionYear - graduationYear > 2) {
    errors.push('Unusual gap between graduation and bar admission - please verify dates');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

// File validation
export const ALLOWED_FILE_TYPES = {
  documents: ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'],
  images: ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'],
  all: ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg', 'image/webp', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
};

export const MAX_FILE_SIZES = {
  document: 10 * 1024 * 1024, // 10MB
  image: 5 * 1024 * 1024, // 5MB
  resume: 5 * 1024 * 1024 // 5MB
};

export const validateFileType = (file: File, allowedTypes: string[]): boolean => {
  return allowedTypes.includes(file.type);
};

export const validateFileSize = (file: File, maxSize: number): boolean => {
  return file.size <= maxSize;
};

// Zod schemas for comprehensive validation
export const professionalInfoSchema = z.object({
  bar_number: z.string().min(1, 'Bar number is required'),
  
  state_licensed: z.string()
    .refine(val => US_STATES.includes(val.toUpperCase()), 'Please select a valid state'),
  
  admission_date: z.string()
    .refine(validatePastDate, 'Admission date must be in the past')
    .refine(val => {
      const date = new Date(val);
      return date.getFullYear() >= 1950;
    }, 'Admission date must be after 1950'),
  
  law_school: z.string().min(1, 'Law school is required'),
  
  graduation_year: z.number()
    .min(1950, 'Graduation year must be after 1950')
    .max(new Date().getFullYear(), 'Graduation year cannot be in the future'),
  
  additional_states: z.array(z.string()).optional()
}).refine((data) => {
  // Validate bar number format for the selected state
  if (data.state_licensed && data.bar_number && !validateBarNumber(data.bar_number, data.state_licensed)) {
    return false;
  }
  
  // Validate experience consistency
  const validation = validateExperienceConsistency(
    data.graduation_year,
    data.admission_date,
    0 // Will be validated in practice areas step
  );
  return validation.isValid;
}, {
  message: 'Please verify all information is consistent and accurate',
  path: ['bar_number']
});

export const contactInfoSchema = z.object({
  email: z.string()
    .email('Invalid email format')
    .refine(validateProfessionalEmail, 'Please use a professional email address'),
  
  phone: z.string()
    .regex(PHONE_REGEX, 'Invalid phone number format'),
  
  address: z.object({
    street: z.string().min(1, 'Street address is required'),
    city: z.string().min(1, 'City is required'),
    state: z.string().refine(val => US_STATES.includes(val.toUpperCase()), 'Invalid state'),
    zip_code: z.string().regex(/^\d{5}(-\d{4})?$/, 'Invalid ZIP code format')
  })
});

export const practiceAreaSchema = z.object({
  practice_areas: z.array(z.object({
    practice_area_id: z.string().min(1, 'Practice area is required'),
    years_experience: z.number()
      .min(0, 'Experience cannot be negative')
      .max(70, 'Experience seems unusually high'),
    specialization_notes: z.string().optional(),
    is_primary: z.boolean()
  })).min(1, 'At least one practice area is required'),
  
  total_years_practicing: z.number()
    .min(0, 'Total years cannot be negative')
    .max(70, 'Experience seems unusually high')
});

// Real-time validation helpers
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

// Validation message severity
export type ValidationSeverity = 'error' | 'warning' | 'info' | 'success';

export interface ValidationMessage {
  field: string;
  message: string;
  severity: ValidationSeverity;
  code?: string;
}

// Cross-field validation rules
export const crossFieldValidations = {
  experienceConsistency: (data: any): ValidationMessage[] => {
    const messages: ValidationMessage[] = [];
    
    if (data.graduation_year && data.admission_date && data.total_years_practicing) {
      const validation = validateExperienceConsistency(
        data.graduation_year,
        data.admission_date,
        data.total_years_practicing
      );
      
      validation.errors.forEach(error => {
        messages.push({
          field: 'experience',
          message: error,
          severity: 'error',
          code: 'EXPERIENCE_INCONSISTENCY'
        });
      });
    }
    
    return messages;
  },
  
  practiceAreaExperience: (data: any): ValidationMessage[] => {
    const messages: ValidationMessage[] = [];
    
    if (data.practice_areas && data.total_years_practicing) {
      const maxPracticeAreaExperience = Math.max(
        ...data.practice_areas.map((pa: any) => pa.years_experience || 0)
      );
      
      if (maxPracticeAreaExperience > data.total_years_practicing) {
        messages.push({
          field: 'practice_areas',
          message: 'Practice area experience cannot exceed total years practicing',
          severity: 'error',
          code: 'PRACTICE_AREA_EXPERIENCE_MISMATCH'
        });
      }
    }
    
    return messages;
  }
};

// Validation context for form state
export interface ValidationContext {
  field: string;
  value: any;
  formData: Record<string, any>;
  stepData?: Record<string, any>;
}

// Advanced validation rules
export const advancedValidationRules = {
  // Check if email domain exists (would need API call in real implementation)
  emailDomainExists: async (email: string): Promise<boolean> => {
    // Placeholder for domain validation
    return true;
  },
  
  // Validate bar number against state database (would need API call)
  validateBarNumberWithState: async (barNumber: string, state: string): Promise<boolean> => {
    // Placeholder for bar number validation
    return true;
  },
  
  // Check law school accreditation
  validateLawSchoolAccreditation: async (schoolName: string): Promise<boolean> => {
    // Placeholder for law school validation
    return true;
  }
};