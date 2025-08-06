import { useState, useEffect, useCallback, useRef } from 'react';
import { onboardingService } from '../services/onboardingService';
import type {
  OnboardingSession,
  OnboardingState,
  StepValidationResponse,
  OnboardingProgressResponse,
  CompleteOnboardingData,
  SessionRecoveryData,
  AutoSaveState,
  StepNavigation,
  DocumentUploadResponse,
  DocumentListResponse,
  ProfessionalReference
} from '../types/onboarding';

export interface UseOnboardingReturn {
  // State
  state: OnboardingState;
  
  // Session management
  startSession: (termsAgreed: boolean) => Promise<void>;
  resumeSession: () => Promise<void>;
  checkSessionRecovery: () => Promise<SessionRecoveryData>;
  
  // Step navigation
  goToStep: (step: number) => void;
  goToNextStep: () => void;
  goToPreviousStep: () => void;
  getStepNavigation: () => StepNavigation;
  
  // Data management
  saveStepData: (stepNumber: number, data: Record<string, any>) => Promise<StepValidationResponse>;
  getStepData: (stepNumber: number) => Promise<Record<string, any>>;
  getAllStepData: () => Promise<Partial<CompleteOnboardingData>>;
  
  // Auto-save
  enableAutoSave: (stepNumber: number, data: Record<string, any>) => void;
  disableAutoSave: (stepNumber: number) => void;
  
  // Validation
  validateStep: (stepNumber: number, data: Record<string, any>) => Promise<StepValidationResponse>;
  validateAllSteps: () => Promise<boolean>;
  
  // Document management
  uploadDocument: (documentType: any, file: File, metadata?: Record<string, any>) => Promise<DocumentUploadResponse>;
  getDocuments: () => Promise<DocumentListResponse>;
  deleteDocument: (documentId: string) => Promise<void>;
  
  // References
  addReference: (reference: ProfessionalReference) => Promise<void>;
  getReferences: () => Promise<ProfessionalReference[]>;
  
  // Submission
  submitOnboarding: () => Promise<void>;
  
  // Progress
  refreshProgress: () => Promise<void>;
  
  // Utilities
  clearError: () => void;
  resetOnboarding: () => void;
}

const TOTAL_STEPS = 9;
const AUTO_SAVE_DELAY = 30000; // 30 seconds

export const useOnboarding = (): UseOnboardingReturn => {
  const [state, setState] = useState<OnboardingState>({
    currentStep: 1,
    stepData: {},
    isLoading: false,
    isSaving: false,
    autoSave: {
      isEnabled: true,
      isSaving: false
    },
    progress: null
  });

  const autoSaveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const sessionTokenRef = useRef<string | null>(null);

  // Update session token when session changes
  useEffect(() => {
    if (state.session?.session_token) {
      sessionTokenRef.current = state.session.session_token;
    }
  }, [state.session]);

  // Auto-save cleanup
  useEffect(() => {
    return () => {
      if (autoSaveTimeoutRef.current) {
        clearTimeout(autoSaveTimeoutRef.current);
      }
    };
  }, []);

  const updateState = useCallback((updates: Partial<OnboardingState>) => {
    setState(prev => ({ ...prev, ...updates }));
  }, []);

  const setError = useCallback((error: string) => {
    updateState({ error, isLoading: false, isSaving: false });
  }, [updateState]);

  const clearError = useCallback(() => {
    updateState({ error: undefined });
  }, [updateState]);

  // Session management
  const startSession = useCallback(async (termsAgreed: boolean) => {
    try {
      updateState({ isLoading: true, error: undefined });
      
      const session = await onboardingService.startSession({ terms_agreed: termsAgreed });
      const progress = await onboardingService.getProgress(session.session_token);
      
      updateState({
        session,
        currentStep: session.current_step,
        progress,
        isLoading: false
      });
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to start onboarding session');
    }
  }, [updateState, setError]);

  const resumeSession = useCallback(async () => {
    try {
      updateState({ isLoading: true, error: undefined });
      
      const session = await onboardingService.resumeSession();
      const progress = await onboardingService.getProgress(session.session_token);
      
      // Load existing step data
      const stepData: Partial<CompleteOnboardingData> = {};
      for (let step = 1; step <= session.current_step; step++) {
        try {
          const data = await onboardingService.getStepData(session.session_token, step);
          if (data.completed) {
            (stepData as any)[`step_${step}`] = data.data;
          }
        } catch (error) {
          // Step might not have data, continue
        }
      }
      
      updateState({
        session,
        currentStep: session.current_step,
        stepData,
        progress,
        isLoading: false
      });
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to resume onboarding session');
    }
  }, [updateState, setError]);

  const checkSessionRecovery = useCallback(async (): Promise<SessionRecoveryData> => {
    try {
      return await onboardingService.checkSessionRecovery();
    } catch (error) {
      return {
        hasExistingSession: false,
        canResume: false
      };
    }
  }, []);

  // Step navigation
  const goToStep = useCallback((step: number) => {
    if (step >= 1 && step <= TOTAL_STEPS) {
      updateState({ currentStep: step });
    }
  }, [updateState]);

  const goToNextStep = useCallback(() => {
    if (state.currentStep < TOTAL_STEPS) {
      updateState({ currentStep: state.currentStep + 1 });
    }
  }, [state.currentStep, updateState]);

  const goToPreviousStep = useCallback(() => {
    if (state.currentStep > 1) {
      updateState({ currentStep: state.currentStep - 1 });
    }
  }, [state.currentStep, updateState]);

  const getStepNavigation = useCallback((): StepNavigation => {
    const completedSteps = state.session?.completed_steps || [];
    
    return {
      canGoBack: state.currentStep > 1,
      canGoNext: state.currentStep < TOTAL_STEPS && completedSteps.includes(state.currentStep),
      canSkip: false, // Most steps are required
      nextStep: state.currentStep < TOTAL_STEPS ? state.currentStep + 1 : undefined,
      previousStep: state.currentStep > 1 ? state.currentStep - 1 : undefined
    };
  }, [state.currentStep, state.session]);

  // Data management
  const saveStepData = useCallback(async (
    stepNumber: number,
    data: Record<string, any>
  ): Promise<StepValidationResponse> => {
    if (!sessionTokenRef.current) {
      throw new Error('No active session');
    }

    try {
      updateState({ isSaving: true, error: undefined });
      
      const validation = await onboardingService.saveStepData(
        sessionTokenRef.current,
        stepNumber,
        data
      );

      // Update local step data
      const updatedStepData = { ...state.stepData };
      (updatedStepData as any)[`step_${stepNumber}`] = data;
      
      // Refresh session and progress
      const session = await onboardingService.getSessionStatus(sessionTokenRef.current);
      const progress = await onboardingService.getProgress(sessionTokenRef.current);

      updateState({
        stepData: updatedStepData,
        session,
        progress,
        isSaving: false
      });

      return validation;
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to save step data');
      throw error;
    }
  }, [state.stepData, updateState, setError]);

  const getStepData = useCallback(async (stepNumber: number): Promise<Record<string, any>> => {
    if (!sessionTokenRef.current) {
      throw new Error('No active session');
    }

    try {
      const response = await onboardingService.getStepData(sessionTokenRef.current, stepNumber);
      return response.data || {};
    } catch (error: any) {
      console.warn(`No data found for step ${stepNumber}`);
      return {};
    }
  }, []);

  const getAllStepData = useCallback(async (): Promise<Partial<CompleteOnboardingData>> => {
    if (!sessionTokenRef.current) {
      throw new Error('No active session');
    }

    return await onboardingService.getAllStepData(sessionTokenRef.current);
  }, []);

  // Auto-save functionality
  const enableAutoSave = useCallback((stepNumber: number, data: Record<string, any>) => {
    if (!sessionTokenRef.current || !state.autoSave.isEnabled) {
      return;
    }

    // Clear existing timeout
    if (autoSaveTimeoutRef.current) {
      clearTimeout(autoSaveTimeoutRef.current);
    }

    // Set new timeout
    autoSaveTimeoutRef.current = setTimeout(async () => {
      try {
        updateState({ 
          autoSave: { ...state.autoSave, isSaving: true, lastSaved: undefined } 
        });

        await onboardingService.saveDraft(sessionTokenRef.current!, stepNumber, data);
        
        updateState({ 
          autoSave: { 
            ...state.autoSave, 
            isSaving: false, 
            lastSaved: new Date().toISOString(),
            saveError: undefined
          } 
        });
      } catch (error: any) {
        updateState({ 
          autoSave: { 
            ...state.autoSave, 
            isSaving: false,
            saveError: 'Auto-save failed'
          } 
        });
      }
    }, AUTO_SAVE_DELAY);
  }, [sessionTokenRef.current, state.autoSave, updateState]);

  const disableAutoSave = useCallback((stepNumber: number) => {
    if (autoSaveTimeoutRef.current) {
      clearTimeout(autoSaveTimeoutRef.current);
      autoSaveTimeoutRef.current = null;
    }
    
    if (sessionTokenRef.current) {
      onboardingService.clearAutoSave(sessionTokenRef.current, stepNumber);
    }
  }, []);

  // Validation
  const validateStep = useCallback(async (
    stepNumber: number,
    data: Record<string, any>
  ): Promise<StepValidationResponse> => {
    if (!sessionTokenRef.current) {
      throw new Error('No active session');
    }

    return await onboardingService.validateStep(sessionTokenRef.current, stepNumber, data);
  }, []);

  const validateAllSteps = useCallback(async (): Promise<boolean> => {
    if (!sessionTokenRef.current) {
      throw new Error('No active session');
    }

    try {
      const result = await onboardingService.validateAllSteps(sessionTokenRef.current);
      return result.isValid;
    } catch (error) {
      return false;
    }
  }, []);

  // Document management
  const uploadDocument = useCallback(async (
    documentType: any,
    file: File,
    metadata?: Record<string, any>
  ): Promise<DocumentUploadResponse> => {
    if (!sessionTokenRef.current) {
      throw new Error('No active session');
    }

    return await onboardingService.uploadDocument(
      sessionTokenRef.current,
      documentType,
      file,
      metadata
    );
  }, []);

  const getDocuments = useCallback(async (): Promise<DocumentListResponse> => {
    if (!sessionTokenRef.current) {
      throw new Error('No active session');
    }

    return await onboardingService.getDocuments(sessionTokenRef.current);
  }, []);

  const deleteDocument = useCallback(async (documentId: string): Promise<void> => {
    if (!sessionTokenRef.current) {
      throw new Error('No active session');
    }

    await onboardingService.deleteDocument(sessionTokenRef.current, documentId);
  }, []);

  // References
  const addReference = useCallback(async (reference: ProfessionalReference): Promise<void> => {
    if (!sessionTokenRef.current) {
      throw new Error('No active session');
    }

    await onboardingService.addReference(sessionTokenRef.current, reference);
  }, []);

  const getReferences = useCallback(async (): Promise<ProfessionalReference[]> => {
    if (!sessionTokenRef.current) {
      throw new Error('No active session');
    }

    return await onboardingService.getReferences(sessionTokenRef.current);
  }, []);

  // Submission
  const submitOnboarding = useCallback(async (): Promise<void> => {
    if (!sessionTokenRef.current) {
      throw new Error('No active session');
    }

    try {
      updateState({ isLoading: true, error: undefined });
      
      await onboardingService.submitOnboarding(sessionTokenRef.current);
      
      // Refresh session status
      const session = await onboardingService.getSessionStatus(sessionTokenRef.current);
      
      updateState({
        session,
        isLoading: false
      });
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to submit onboarding');
    }
  }, [updateState, setError]);

  // Progress
  const refreshProgress = useCallback(async (): Promise<void> => {
    if (!sessionTokenRef.current) {
      return;
    }

    try {
      const progress = await onboardingService.getProgress(sessionTokenRef.current);
      updateState({ progress });
    } catch (error) {
      console.warn('Failed to refresh progress');
    }
  }, [updateState]);

  // Utilities
  const resetOnboarding = useCallback(() => {
    setState({
      currentStep: 1,
      stepData: {},
      isLoading: false,
      isSaving: false,
      autoSave: {
        isEnabled: true,
        isSaving: false
      },
      progress: null
    });
    sessionTokenRef.current = null;
    
    if (autoSaveTimeoutRef.current) {
      clearTimeout(autoSaveTimeoutRef.current);
      autoSaveTimeoutRef.current = null;
    }
  }, []);

  return {
    state,
    startSession,
    resumeSession,
    checkSessionRecovery,
    goToStep,
    goToNextStep,
    goToPreviousStep,
    getStepNavigation,
    saveStepData,
    getStepData,
    getAllStepData,
    enableAutoSave,
    disableAutoSave,
    validateStep,
    validateAllSteps,
    uploadDocument,
    getDocuments,
    deleteDocument,
    addReference,
    getReferences,
    submitOnboarding,
    refreshProgress,
    clearError,
    resetOnboarding
  };
};