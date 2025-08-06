import axios from 'axios';
import type { AxiosInstance } from 'axios';
import type { ApiResponse, AuthTokens } from '../types';
import type {
  OnboardingSession,
  OnboardingSessionCreate,
  StepValidationResponse,
  StepDataSave,
  OnboardingProgressResponse,
  OnboardingSubmissionResponse,
  DocumentUploadResponse,
  DocumentListResponse,
  DocumentType,
  CompleteOnboardingData,
  SessionRecoveryData,
  ProfessionalReference
} from '../types/onboarding';
import { storage } from '../utils';

class OnboardingService {
  private api: AxiosInstance;
  private baseUrl = '/onboarding';

  constructor() {
    this.api = axios.create({
      baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1',
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add auth token
    this.api.interceptors.request.use(
      (config) => {
        // Check for lawyer tokens first, then regular user tokens
        const lawyerTokens = storage.get<AuthTokens>('lawyer_auth_tokens');
        const userTokens = storage.get<AuthTokens>('auth_tokens');
        
        const tokens = lawyerTokens || userTokens;
        if (tokens?.accessToken) {
          config.headers.Authorization = `Bearer ${tokens.accessToken}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );
  }

  // Helper method to handle API responses
  private handleResponse<T>(response: any): T {
    return response.data.data;
  }

  /**
   * Start a new onboarding session
   */
  async startSession(data: OnboardingSessionCreate): Promise<OnboardingSession> {
    const response = await this.api.post<ApiResponse<OnboardingSession>>(
      `${this.baseUrl}/start`,
      data
    );
    return this.handleResponse(response);
  }

  /**
   * Resume an existing onboarding session
   */
  async resumeSession(): Promise<OnboardingSession> {
    const response = await this.api.post<ApiResponse<OnboardingSession>>(
      `${this.baseUrl}/resume`
    );
    return this.handleResponse(response);
  }

  /**
   * Get current session status
   */
  async getSessionStatus(sessionToken: string): Promise<OnboardingSession> {
    const response = await this.api.get<ApiResponse<OnboardingSession>>(
      `${this.baseUrl}/session`,
      {
        headers: {
          'X-Onboarding-Token': sessionToken
        }
      }
    );
    return this.handleResponse(response);
  }

  /**
   * Save step data
   */
  async saveStepData(
    sessionToken: string,
    stepNumber: number,
    data: Record<string, any>
  ): Promise<StepValidationResponse> {
    const response = await this.api.post<ApiResponse<StepValidationResponse>>(
      `${this.baseUrl}/step/${stepNumber}`,
      data,
      {
        headers: {
          'X-Onboarding-Token': sessionToken
        }
      }
    );
    return this.handleResponse(response);
  }

  /**
   * Get step data
   */
  async getStepData(
    sessionToken: string,
    stepNumber: number
  ): Promise<{ step: number; data: Record<string, any>; completed: boolean; can_edit: boolean }> {
    const response = await this.api.get<ApiResponse<any>>(
      `${this.baseUrl}/step/${stepNumber}`,
      {
        headers: {
          'X-Onboarding-Token': sessionToken
        }
      }
    );
    return this.handleResponse(response);
  }

  /**
   * Auto-save step data as draft
   */
  async saveDraft(
    sessionToken: string,
    stepNumber: number,
    data: Record<string, any>
  ): Promise<{ status: string; message: string }> {
    const response = await this.api.post<ApiResponse<{ status: string; message: string }>>(
      `${this.baseUrl}/save-draft`,
      { step_number: stepNumber, data },
      {
        headers: {
          'X-Onboarding-Token': sessionToken
        }
      }
    );
    return this.handleResponse(response);
  }

  /**
   * Get onboarding progress
   */
  async getProgress(sessionToken: string): Promise<OnboardingProgressResponse> {
    const response = await this.api.get<ApiResponse<OnboardingProgressResponse>>(
      `${this.baseUrl}/progress`,
      {
        headers: {
          'X-Onboarding-Token': sessionToken
        }
      }
    );
    return this.handleResponse(response);
  }

  /**
   * Validate step data without saving
   */
  async validateStep(
    sessionToken: string,
    stepNumber: number,
    data: Record<string, any>
  ): Promise<StepValidationResponse> {
    const response = await this.api.post<ApiResponse<StepValidationResponse>>(
      `${this.baseUrl}/validate-step`,
      { step_number: stepNumber, data },
      {
        headers: {
          'X-Onboarding-Token': sessionToken
        }
      }
    );
    return this.handleResponse(response);
  }

  /**
   * Submit completed onboarding
   */
  async submitOnboarding(sessionToken: string): Promise<OnboardingSubmissionResponse> {
    const response = await this.api.post<ApiResponse<OnboardingSubmissionResponse>>(
      `${this.baseUrl}/submit`,
      {},
      {
        headers: {
          'X-Onboarding-Token': sessionToken
        }
      }
    );
    return this.handleResponse(response);
  }

  /**
   * Upload document
   */
  async uploadDocument(
    sessionToken: string,
    documentType: DocumentType,
    file: File,
    metadata?: Record<string, any>
  ): Promise<DocumentUploadResponse> {
    const formData = new FormData();
    formData.append('document_type', documentType);
    formData.append('file', file);
    
    if (metadata) {
      formData.append('metadata', JSON.stringify(metadata));
    }

    const response = await this.api.post<ApiResponse<DocumentUploadResponse>>(
      `${this.baseUrl}/documents/upload`,
      formData,
      {
        headers: {
          'X-Onboarding-Token': sessionToken,
          'Content-Type': 'multipart/form-data'
        }
      }
    );
    return this.handleResponse(response);
  }

  /**
   * Get uploaded documents
   */
  async getDocuments(sessionToken: string): Promise<DocumentListResponse> {
    const response = await this.api.get<ApiResponse<DocumentListResponse>>(
      `${this.baseUrl}/documents`,
      {
        headers: {
          'X-Onboarding-Token': sessionToken
        }
      }
    );
    return this.handleResponse(response);
  }

  /**
   * Delete document
   */
  async deleteDocument(
    sessionToken: string,
    documentId: string
  ): Promise<{ status: string; message: string }> {
    const response = await this.api.delete<ApiResponse<{ status: string; message: string }>>(
      `${this.baseUrl}/documents/${documentId}`,
      {
        headers: {
          'X-Onboarding-Token': sessionToken
        }
      }
    );
    return this.handleResponse(response);
  }

  /**
   * Add professional reference
   */
  async addReference(
    sessionToken: string,
    reference: ProfessionalReference
  ): Promise<{ status: string; message: string }> {
    const response = await this.api.post<ApiResponse<{ status: string; message: string }>>(
      `${this.baseUrl}/references`,
      reference,
      {
        headers: {
          'X-Onboarding-Token': sessionToken
        }
      }
    );
    return this.handleResponse(response);
  }

  /**
   * Get professional references
   */
  async getReferences(sessionToken: string): Promise<ProfessionalReference[]> {
    const response = await this.api.get<ApiResponse<ProfessionalReference[]>>(
      `${this.baseUrl}/references`,
      {
        headers: {
          'X-Onboarding-Token': sessionToken
        }
      }
    );
    return this.handleResponse(response);
  }

  /**
   * Check for existing session and recovery data
   */
  async checkSessionRecovery(): Promise<SessionRecoveryData> {
    try {
      const session = await this.resumeSession();
      return {
        hasExistingSession: true,
        sessionData: session,
        lastStep: session.current_step,
        canResume: session.status === 'in_progress'
      };
    } catch (error) {
      return {
        hasExistingSession: false,
        canResume: false
      };
    }
  }

  /**
   * Get all step data for review
   */
  async getAllStepData(sessionToken: string): Promise<Partial<CompleteOnboardingData>> {
    const stepData: Partial<CompleteOnboardingData> = {};
    
    try {
      // Get data for all 9 steps
      for (let step = 1; step <= 9; step++) {
        try {
          const data = await this.getStepData(sessionToken, step);
          if (data.completed && data.data) {
            (stepData as any)[`step_${step}`] = data.data;
          }
        } catch (error) {
          // Step might not have data yet, continue
          console.warn(`No data found for step ${step}`);
        }
      }
    } catch (error) {
      console.error('Error fetching all step data:', error);
    }

    return stepData;
  }

  /**
   * Validate all completed steps
   */
  async validateAllSteps(sessionToken: string): Promise<{
    isValid: boolean;
    stepValidations: Record<number, StepValidationResponse>;
    overallErrors: string[];
  }> {
    const stepValidations: Record<number, StepValidationResponse> = {};
    const overallErrors: string[] = [];
    let isValid = true;

    try {
      const allStepData = await this.getAllStepData(sessionToken);
      
      for (let step = 1; step <= 9; step++) {
        const stepKey = `step_${step}` as keyof CompleteOnboardingData;
        const stepData = allStepData[stepKey];
        
        if (stepData) {
          try {
            const validation = await this.validateStep(sessionToken, step, stepData);
            stepValidations[step] = validation;
            
            if (!validation.is_valid) {
              isValid = false;
              overallErrors.push(...validation.validation_errors);
            }
          } catch (error) {
            isValid = false;
            overallErrors.push(`Failed to validate step ${step}`);
          }
        }
      }
    } catch (error) {
      isValid = false;
      overallErrors.push('Failed to retrieve step data for validation');
    }

    return {
      isValid,
      stepValidations,
      overallErrors
    };
  }

  /**
   * Auto-save with debouncing
   */
  private autoSaveTimeouts: Record<string, NodeJS.Timeout> = {};

  async autoSave(
    sessionToken: string,
    stepNumber: number,
    data: Record<string, any>,
    delay: number = 2000
  ): Promise<void> {
    const key = `${sessionToken}-${stepNumber}`;
    
    // Clear existing timeout
    if (this.autoSaveTimeouts[key]) {
      clearTimeout(this.autoSaveTimeouts[key]);
    }

    // Set new timeout
    this.autoSaveTimeouts[key] = setTimeout(async () => {
      try {
        await this.saveDraft(sessionToken, stepNumber, data);
        console.log(`Auto-saved step ${stepNumber}`);
      } catch (error) {
        console.error(`Auto-save failed for step ${stepNumber}:`, error);
      } finally {
        delete this.autoSaveTimeouts[key];
      }
    }, delay);
  }

  /**
   * Clear auto-save timeout
   */
  clearAutoSave(sessionToken: string, stepNumber: number): void {
    const key = `${sessionToken}-${stepNumber}`;
    if (this.autoSaveTimeouts[key]) {
      clearTimeout(this.autoSaveTimeouts[key]);
      delete this.autoSaveTimeouts[key];
    }
  }
}

export const onboardingService = new OnboardingService();