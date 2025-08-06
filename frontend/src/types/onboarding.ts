// Onboarding Types based on the 9-step architecture
export interface OnboardingSession {
  id: string;
  session_token: string;
  current_step: number;
  total_steps: number;
  status: 'in_progress' | 'completed' | 'submitted' | 'expired' | 'abandoned';
  completion_percentage: number;
  completed_steps: number[];
  expires_at: string;
  last_activity: string;
}

export interface OnboardingSessionCreate {
  terms_agreed: boolean;
}

export interface StepValidationResponse {
  step: number;
  is_valid: boolean;
  can_proceed: boolean;
  completion_percentage: number;
  validation_errors: string[];
  warnings: string[];
  next_step?: number;
}

export interface StepDataSave {
  step_number: number;
  data: Record<string, any>;
}

export interface OnboardingProgressResponse {
  current_step: number;
  total_steps: number;
  completion_percentage: number;
  completed_steps: number[];
  step_summaries: StepSummary[];
  estimated_time_remaining: number;
}

export interface StepSummary {
  step_number: number;
  title: string;
  is_completed: boolean;
  is_current: boolean;
  completion_percentage: number;
}

export interface OnboardingSubmissionResponse {
  submission_id: string;
  status: 'submitted';
  estimated_review_time: string;
  next_steps: string[];
  submitted_at: string;
}

// Step 1: Welcome & Role Confirmation
export interface WelcomeStepData {
  terms_agreed: boolean;
  privacy_policy_agreed: boolean;
  lawyer_status_confirmed: boolean;
  verification_requirements_understood: boolean;
}

// Step 2: Professional Information
export interface ProfessionalInfoStepData {
  bar_number: string;
  state_licensed: string;
  admission_date: string;
  law_school: string;
  graduation_year: number;
  additional_states: string[];
}

// Step 3: Practice Areas & Experience
export interface PracticeAreaExperience {
  practice_area_id: string;
  years_experience: number;
  specialization_notes: string;
  is_primary: boolean;
}

export interface PreviousFirm {
  firm_name: string;
  position: string;
  start_date: string;
  end_date?: string;
  is_current: boolean;
}

export interface PracticeAreasStepData {
  practice_areas: PracticeAreaExperience[];
  total_years_practicing: number;
  previous_firms: PreviousFirm[];
}

// Step 4: Professional Profile
export interface EducationDetail {
  institution: string;
  degree: string;
  year: number;
  honors?: string;
}

export interface ProfessionalMembership {
  organization: string;
  membership_type: string;
  start_date: string;
}

export interface Award {
  title: string;
  organization: string;
  year: number;
  description: string;
}

export interface ProfileStepData {
  professional_bio: string;
  languages_spoken: string[];
  education_details: EducationDetail[];
  professional_memberships: ProfessionalMembership[];
  awards_recognition: Award[];
}

// Step 5: Pricing & Availability
export interface AvailabilitySchedule {
  monday: DayAvailability;
  tuesday: DayAvailability;
  wednesday: DayAvailability;
  thursday: DayAvailability;
  friday: DayAvailability;
  saturday: DayAvailability;
  sunday: DayAvailability;
}

export interface DayAvailability {
  start: string;
  end: string;
  available: boolean;
}

export interface PricingStepData {
  consultation_fee: number;
  hourly_rate?: number;
  fee_structure_notes: string;
  availability_schedule: AvailabilitySchedule;
  timezone: string;
  consultation_types: ('phone' | 'video' | 'in_person')[];
  advance_booking_days: number;
  consultation_duration_options: number[];
}

// Step 6: Required Documents
export interface DocumentMetadata {
  expiration_date?: string;
  issuing_authority?: string;
  document_number?: string;
}

export interface DocumentUpload {
  document_type: DocumentType;
  file_id?: string;
  file?: File;
  metadata?: DocumentMetadata;
}

export type DocumentType = 
  | 'bar_certificate'
  | 'professional_license'
  | 'malpractice_insurance'
  | 'law_degree'
  | 'professional_headshot'
  | 'resume_cv'
  | 'office_photos'
  | 'additional_certifications'
  | 'sample_work';

export interface RequiredDocumentsStepData {
  documents: DocumentUpload[];
}

// Step 7: Optional Documents
export interface OptionalDocumentsStepData {
  documents: DocumentUpload[];
}

// Step 8: Professional References
export interface ProfessionalReference {
  name: string;
  title: string;
  organization: string;
  email: string;
  phone: string;
  relationship: string;
  years_known: number;
}

export interface ReferencesStepData {
  references: ProfessionalReference[];
  reference_permission: boolean;
}

// Step 9: Review & Submit
export interface ReviewStepData {
  final_terms_agreed: boolean;
  accuracy_confirmed: boolean;
  submission_notes?: string;
}

// Complete onboarding data
export interface CompleteOnboardingData {
  step_1: WelcomeStepData;
  step_2: ProfessionalInfoStepData;
  step_3: PracticeAreasStepData;
  step_4: ProfileStepData;
  step_5: PricingStepData;
  step_6: RequiredDocumentsStepData;
  step_7: OptionalDocumentsStepData;
  step_8: ReferencesStepData;
  step_9: ReviewStepData;
}

// Document upload response
export interface DocumentUploadResponse {
  file_id: string;
  document_type: DocumentType;
  upload_status: 'completed' | 'failed' | 'processing';
  processing_status: 'pending' | 'processing' | 'completed' | 'failed';
  file_size: number;
  file_name: string;
}

export interface DocumentListResponse {
  documents: UploadedDocument[];
  required_documents_complete: boolean;
  missing_documents: DocumentType[];
}

export interface UploadedDocument {
  id: string;
  document_type: string;
  document_name: string;
  file_size: number;
  status: string;
  is_required: boolean;
  uploaded_at: string;
  verified_at?: string;
}

// Validation schemas for each step
export interface StepValidationSchema {
  step_1: WelcomeStepData;
  step_2: ProfessionalInfoStepData;
  step_3: PracticeAreasStepData;
  step_4: ProfileStepData;
  step_5: PricingStepData;
  step_6: RequiredDocumentsStepData;
  step_7: OptionalDocumentsStepData;
  step_8: ReferencesStepData;
  step_9: ReviewStepData;
}

// Auto-save functionality
export interface AutoSaveState {
  isEnabled: boolean;
  lastSaved?: string;
  isSaving: boolean;
  saveError?: string;
}

// Session recovery
export interface SessionRecoveryData {
  hasExistingSession: boolean;
  sessionData?: OnboardingSession;
  lastStep?: number;
  canResume: boolean;
}

// Step configuration
export interface StepConfig {
  step: number;
  title: string;
  description: string;
  icon: string;
  isRequired: boolean;
  estimatedTime: number; // in minutes
  dependencies?: number[]; // steps that must be completed first
}

// Onboarding context state
export interface OnboardingState {
  session?: OnboardingSession;
  currentStep: number;
  stepData: Partial<CompleteOnboardingData>;
  isLoading: boolean;
  isSaving: boolean;
  error?: string;
  autoSave: AutoSaveState;
  progress: OnboardingProgressResponse | null;
}

// Step navigation
export interface StepNavigation {
  canGoBack: boolean;
  canGoNext: boolean;
  canSkip: boolean;
  nextStep?: number;
  previousStep?: number;
}

// Form validation
export interface FieldValidation {
  field: string;
  message: string;
  type: 'error' | 'warning';
}

export interface StepValidation {
  isValid: boolean;
  errors: FieldValidation[];
  warnings: FieldValidation[];
}