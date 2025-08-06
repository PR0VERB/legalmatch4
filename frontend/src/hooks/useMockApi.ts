import { useState, useEffect, useCallback } from 'react';
import { mockApiService } from '../services/mockApi';
import type {
  Lawyer,
  LawyerMatch,
  LegalQuery,
  Consultation,
  AvailabilitySlot,
  Message,
  ChatSession,
  FileUpload,
  Payment,
  Review,
  Dispute,
  PracticeArea,
  Notification,
  LegalIntakeForm,
  BookingForm,
  FilterOptions,
  PaginatedResponse,
  // Lawyer-specific types
  LawyerOnboardingData,
  LawyerAvailability,
  LawyerClient,
  LawyerEarnings,
  EarningTransaction,
  PayoutRequest,
  VerificationDocument,
  VerificationStatus,
  LawyerDashboardStats,
  CalendarEvent,
  LawyerFileUpload,
  ExportRequest,
  LawyerNote,
  ClientIntakeSummary,
} from '../types';

// Mock query state interface
interface MockQueryState<T> {
  data: T | undefined;
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

// Mock mutation state interface
interface MockMutationState<TData, TVariables> {
  data: TData | undefined;
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  mutate: (variables: TVariables) => Promise<void>;
  mutateAsync: (variables: TVariables) => Promise<TData>;
}

// Generic hook for creating mock queries
function useMockQuery<T>(
  queryKey: readonly (string | number | boolean | undefined)[],
  queryFn: () => Promise<T>,
  options: {
    enabled?: boolean;
    staleTime?: number;
    refetchInterval?: number;
  } = {}
): MockQueryState<T> {
  const [data, setData] = useState<T | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = useCallback(async () => {
    if (options.enabled === false) return;
    
    try {
      setIsLoading(true);
      setIsError(false);
      setError(null);
      const result = await queryFn();
      setData(result);
    } catch (err) {
      setIsError(true);
      setError(err instanceof Error ? err : new Error('Unknown error'));
    } finally {
      setIsLoading(false);
    }
  }, [queryFn, options.enabled]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Handle refetch interval
  useEffect(() => {
    if (options.refetchInterval) {
      const interval = setInterval(fetchData, options.refetchInterval);
      return () => clearInterval(interval);
    }
  }, [fetchData, options.refetchInterval]);

  return {
    data,
    isLoading,
    isError,
    error,
    refetch: fetchData,
  };
}

// Generic hook for creating mock mutations
function useMockMutation<TData, TVariables>(
  mutationFn: (variables: TVariables) => Promise<TData>,
  options: {
    onSuccess?: (data: TData, variables: TVariables) => void;
    onError?: (error: Error, variables: TVariables) => void;
  } = {}
): MockMutationState<TData, TVariables> {
  const [data, setData] = useState<TData | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(false);
  const [isError, setIsError] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const mutate = useCallback(async (variables: TVariables) => {
    try {
      setIsLoading(true);
      setIsError(false);
      setError(null);
      const result = await mutationFn(variables);
      setData(result);
      options.onSuccess?.(result, variables);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setIsError(true);
      setError(error);
      options.onError?.(error, variables);
    } finally {
      setIsLoading(false);
    }
  }, [mutationFn, options]);

  const mutateAsync = useCallback(async (variables: TVariables): Promise<TData> => {
    setIsLoading(true);
    setIsError(false);
    setError(null);
    
    try {
      const result = await mutationFn(variables);
      setData(result);
      options.onSuccess?.(result, variables);
      return result;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setIsError(true);
      setError(error);
      options.onError?.(error, variables);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [mutationFn, options]);

  return {
    data,
    isLoading,
    isError,
    error,
    mutate,
    mutateAsync,
  };
}

// Query Keys (same as original)
export const queryKeys = {
  lawyers: ['lawyers'] as const,
  lawyer: (id: string) => ['lawyers', id] as const,
  lawyerMatches: (queryId: string) => ['lawyer-matches', queryId] as const,
  lawyerAvailability: (lawyerId: string, date: string) => ['lawyer-availability', lawyerId, date] as const,
  practiceAreas: ['practice-areas'] as const,
  consultations: ['consultations'] as const,
  consultation: (id: string) => ['consultations', id] as const,
  chatSessions: ['chat-sessions'] as const,
  chatSession: (consultationId: string) => ['chat-sessions', consultationId] as const,
  messages: (consultationId: string) => ['messages', consultationId] as const,
  files: ['files'] as const,
  payments: ['payments'] as const,
  reviews: (lawyerId?: string) => lawyerId ? ['reviews', lawyerId] : ['reviews'] as const,
  userReviews: ['user-reviews'] as const,
  disputes: ['disputes'] as const,
  notifications: ['notifications'] as const,
};

// Lawyer Hooks
export function useLawyers(filters: FilterOptions) {
  return useMockQuery(
    [...queryKeys.lawyers, JSON.stringify(filters)],
    () => mockApiService.searchLawyers(filters),
    { staleTime: 5 * 60 * 1000 }
  );
}

export function useLawyer(lawyerId: string) {
  return useMockQuery(
    [...queryKeys.lawyer(lawyerId)],
    () => mockApiService.getLawyer(lawyerId),
    { enabled: !!lawyerId }
  );
}

export function useLawyerMatches(queryId: string) {
  return useMockQuery(
    [...queryKeys.lawyerMatches(queryId)],
    () => mockApiService.getLawyerMatches(queryId),
    { enabled: !!queryId }
  );
}

export function useLawyerAvailability(lawyerId: string, date: string) {
  return useMockQuery(
    [...queryKeys.lawyerAvailability(lawyerId, date)],
    () => mockApiService.getLawyerAvailability(lawyerId, date),
    {
      enabled: !!lawyerId && !!date,
      staleTime: 2 * 60 * 1000
    }
  );
}

// Practice Areas Hook
export function usePracticeAreas() {
  return useMockQuery(
    [...queryKeys.practiceAreas],
    () => mockApiService.getPracticeAreas(),
    { staleTime: 30 * 60 * 1000 }
  );
}

// Legal Query Mutations
export function useSubmitLegalQuery() {
  return useMockMutation(
    (query: LegalIntakeForm) => mockApiService.submitLegalQuery(query),
    {
      onSuccess: () => {
        // In real implementation, would invalidate related queries
        console.log('Legal query submitted successfully');
      },
    }
  );
}

// Consultation Hooks
export function useConsultations() {
  return useMockQuery(
    [...queryKeys.consultations],
    () => mockApiService.getConsultations()
  );
}

export function useConsultation(consultationId: string) {
  return useMockQuery(
    [...queryKeys.consultation(consultationId)],
    () => mockApiService.getConsultation(consultationId),
    { enabled: !!consultationId }
  );
}

export function useBookConsultation() {
  return useMockMutation(
    (bookingData: BookingForm) => mockApiService.bookConsultation(bookingData),
    {
      onSuccess: () => {
        console.log('Consultation booked successfully');
      },
    }
  );
}

export function useCancelConsultation() {
  return useMockMutation(
    ({ consultationId, reason }: { consultationId: string; reason?: string }) =>
      mockApiService.cancelConsultation(consultationId, reason),
    {
      onSuccess: () => {
        console.log('Consultation cancelled successfully');
      },
    }
  );
}

// Chat Hooks
export function useChatSessions() {
  return useMockQuery(
    [...queryKeys.chatSessions],
    () => mockApiService.getChatSessions()
  );
}

export function useChatSession(consultationId: string) {
  return useMockQuery(
    [...queryKeys.chatSession(consultationId)],
    () => mockApiService.getChatSession(consultationId),
    { enabled: !!consultationId }
  );
}

export function useMessages(consultationId: string, page: number = 1) {
  return useMockQuery(
    [...queryKeys.messages(consultationId), page.toString()],
    () => mockApiService.getMessages(consultationId, page),
    { enabled: !!consultationId }
  );
}

export function useSendMessage() {
  return useMockMutation(
    ({ consultationId, content }: { consultationId: string; content: string }) =>
      mockApiService.sendMessage(consultationId, content),
    {
      onSuccess: () => {
        console.log('Message sent successfully');
      },
    }
  );
}

export function useMarkMessagesAsRead() {
  return useMockMutation(
    (consultationId: string) => mockApiService.markMessagesAsRead(consultationId),
    {
      onSuccess: () => {
        console.log('Messages marked as read');
      },
    }
  );
}

// File Upload Hooks
export function useFiles(consultationId?: string) {
  return useMockQuery(
    consultationId ? [...queryKeys.files, consultationId] : [...queryKeys.files],
    () => mockApiService.getFiles(consultationId)
  );
}

export function useUploadFile() {
  return useMockMutation(
    ({ file, consultationId }: { file: File; consultationId?: string }) =>
      mockApiService.uploadFile(file, consultationId),
    {
      onSuccess: () => {
        console.log('File uploaded successfully');
      },
    }
  );
}

export function useDeleteFile() {
  return useMockMutation(
    (fileId: string) => mockApiService.deleteFile(fileId),
    {
      onSuccess: () => {
        console.log('File deleted successfully');
      },
    }
  );
}

// Payment Hooks
export function usePayments() {
  return useMockQuery(
    [...queryKeys.payments],
    () => mockApiService.getPayments()
  );
}

export function useCreatePaymentIntent() {
  return useMockMutation(
    (consultationId: string) => mockApiService.createPaymentIntent(consultationId)
  );
}

export function useConfirmPayment() {
  return useMockMutation(
    (paymentIntentId: string) => mockApiService.confirmPayment(paymentIntentId),
    {
      onSuccess: () => {
        console.log('Payment confirmed successfully');
      },
    }
  );
}

export function useRequestRefund() {
  return useMockMutation(
    ({ paymentId, reason }: { paymentId: string; reason: string }) =>
      mockApiService.requestRefund(paymentId, reason),
    {
      onSuccess: () => {
        console.log('Refund requested successfully');
      },
    }
  );
}

// Review Hooks
export function useReviews(lawyerId?: string) {
  return useMockQuery(
    [...queryKeys.reviews(lawyerId)],
    () => lawyerId ? mockApiService.getReviews(lawyerId) : mockApiService.getUserReviews(),
    { enabled: !!lawyerId || lawyerId === undefined }
  );
}

export function useUserReviews() {
  return useMockQuery(
    [...queryKeys.userReviews],
    () => mockApiService.getUserReviews()
  );
}

export function useSubmitReview() {
  return useMockMutation(
    (reviewData: Omit<Review, 'id' | 'createdAt' | 'updatedAt'>) =>
      mockApiService.submitReview(reviewData),
    {
      onSuccess: () => {
        console.log('Review submitted successfully');
      },
    }
  );
}

// Dispute Hooks
export function useDisputes() {
  return useMockQuery(
    [...queryKeys.disputes],
    () => mockApiService.getDisputes()
  );
}

export function useCreateDispute() {
  return useMockMutation(
    (disputeData: Omit<Dispute, 'id' | 'status' | 'createdAt' | 'updatedAt'>) =>
      mockApiService.createDispute(disputeData),
    {
      onSuccess: () => {
        console.log('Dispute created successfully');
      },
    }
  );
}

// Notification Hooks
export function useNotifications() {
  return useMockQuery(
    [...queryKeys.notifications],
    () => mockApiService.getNotifications(),
    { refetchInterval: 30 * 1000 }
  );
}

export function useMarkNotificationAsRead() {
  return useMockMutation(
    (notificationId: string) => mockApiService.markNotificationAsRead(notificationId),
    {
      onSuccess: () => {
        console.log('Notification marked as read');
      },
    }
  );
}

export function useMarkAllNotificationsAsRead() {
  return useMockMutation(
    () => mockApiService.markAllNotificationsAsRead(),
    {
      onSuccess: () => {
        console.log('All notifications marked as read');
      },
    }
  );
}

// ===== LAWYER-SPECIFIC HOOKS =====

// Lawyer Onboarding
export function useCompleteOnboarding() {
  return useMockMutation(
    (data: LawyerOnboardingData) => mockApiService.completeOnboarding(data),
    {
      onSuccess: () => {
        console.log('Onboarding completed successfully');
      },
    }
  );
}

// Lawyer Dashboard
export function useLawyerDashboardStats() {
  return useMockQuery(
    ['lawyer-dashboard-stats'],
    () => mockApiService.getLawyerDashboardStats()
  );
}

// Lawyer Availability
export function useLawyerAvailabilitySlots() {
  return useMockQuery(
    ['lawyer-availability-slots'],
    () => mockApiService.getLawyerAvailabilitySlots()
  );
}

export function useUpdateLawyerAvailability() {
  return useMockMutation(
    (availability: LawyerAvailability[]) => mockApiService.updateLawyerAvailability(availability),
    {
      onSuccess: () => {
        console.log('Availability updated successfully');
      },
    }
  );
}

export function useCalendarEvents(startDate: string, endDate: string) {
  return useMockQuery(
    ['calendar-events', startDate, endDate],
    () => mockApiService.getCalendarEvents(startDate, endDate),
    { enabled: !!startDate && !!endDate }
  );
}

// Lawyer Client Management
export function useLawyerClients() {
  return useMockQuery(
    ['lawyer-clients'],
    () => mockApiService.getLawyerClients()
  );
}

export function useLawyerClient(clientId: string) {
  return useMockQuery(
    ['lawyer-client', clientId],
    () => mockApiService.getLawyerClient(clientId),
    { enabled: !!clientId }
  );
}

export function useAddClientNote() {
  return useMockMutation(
    ({ clientId, note }: { clientId: string; note: Omit<LawyerNote, 'id' | 'createdAt' | 'updatedAt'> }) =>
      mockApiService.addClientNote(clientId, note),
    {
      onSuccess: () => {
        console.log('Client note added successfully');
      },
    }
  );
}

export function useUpdateClientNote() {
  return useMockMutation(
    ({ clientId, noteId, note }: { clientId: string; noteId: string; note: Partial<LawyerNote> }) =>
      mockApiService.updateClientNote(clientId, noteId, note),
    {
      onSuccess: () => {
        console.log('Client note updated successfully');
      },
    }
  );
}

// Client Intake
export function useClientIntakeSummaries() {
  return useMockQuery(
    ['client-intake-summaries'],
    () => mockApiService.getClientIntakeSummaries()
  );
}

// Lawyer Consultations
export function useLawyerConsultations(status?: string) {
  return useMockQuery(
    ['lawyer-consultations', status || 'all'],
    () => mockApiService.getLawyerConsultations(status)
  );
}

export function useAcceptConsultation() {
  return useMockMutation(
    (consultationId: string) => mockApiService.acceptConsultation(consultationId),
    {
      onSuccess: () => {
        console.log('Consultation accepted successfully');
      },
    }
  );
}

export function useStartConsultation() {
  return useMockMutation(
    (consultationId: string) => mockApiService.startConsultation(consultationId),
    {
      onSuccess: () => {
        console.log('Consultation started successfully');
      },
    }
  );
}

export function useCompleteConsultation() {
  return useMockMutation(
    ({ consultationId, notes }: { consultationId: string; notes?: string }) =>
      mockApiService.completeConsultation(consultationId, notes),
    {
      onSuccess: () => {
        console.log('Consultation completed successfully');
      },
    }
  );
}

// Lawyer Earnings
export function useLawyerEarnings() {
  return useMockQuery(
    ['lawyer-earnings'],
    () => mockApiService.getLawyerEarnings()
  );
}

export function useEarningTransactions(page: number = 1, limit: number = 20) {
  return useMockQuery(
    ['earning-transactions', page.toString(), limit.toString()],
    () => mockApiService.getEarningTransactions(page, limit)
  );
}

export function useRequestPayout() {
  return useMockMutation(
    ({ amount, bankDetails }: { amount: number; bankDetails: any }) =>
      mockApiService.requestPayout(amount, bankDetails),
    {
      onSuccess: () => {
        console.log('Payout requested successfully');
      },
    }
  );
}

export function usePayoutRequests() {
  return useMockQuery(
    ['payout-requests'],
    () => mockApiService.getPayoutRequests()
  );
}

// Lawyer Verification
export function useVerificationStatus() {
  return useMockQuery(
    ['verification-status'],
    () => mockApiService.getVerificationStatus()
  );
}

export function useUploadVerificationDocument() {
  return useMockMutation(
    ({ documentType, file }: { documentType: string; file: File }) =>
      mockApiService.uploadVerificationDocument(documentType, file),
    {
      onSuccess: () => {
        console.log('Verification document uploaded successfully');
      },
    }
  );
}

export function useVerificationDocuments() {
  return useMockQuery(
    ['verification-documents'],
    () => mockApiService.getVerificationDocuments()
  );
}

// Lawyer File Management
export function useUploadLawyerFile() {
  return useMockMutation(
    ({ file, category, isPublic, description }: { 
      file: File; 
      category: string; 
      isPublic?: boolean; 
      description?: string 
    }) => mockApiService.uploadLawyerFile(file, category, isPublic, description),
    {
      onSuccess: () => {
        console.log('Lawyer file uploaded successfully');
      },
    }
  );
}

export function useLawyerFiles(category?: string) {
  return useMockQuery(
    ['lawyer-files', category || 'all'],
    () => mockApiService.getLawyerFiles(category)
  );
}

// Data Export
export function useExportData() {
  return useMockMutation(
    (request: ExportRequest) => mockApiService.exportData(request),
    {
      onSuccess: () => {
        console.log('Data exported successfully');
      },
    }
  );
}

// Lawyer Chat
export function useLawyerChatSessions() {
  return useMockQuery(
    ['lawyer-chat-sessions'],
    () => mockApiService.getLawyerChatSessions()
  );
}

export function useSendLawyerMessage() {
  return useMockMutation(
    ({ consultationId, content }: { consultationId: string; content: string }) =>
      mockApiService.sendLawyerMessage(consultationId, content),
    {
      onSuccess: () => {
        console.log('Lawyer message sent successfully');
      },
    }
  );
}

// Lawyer Reviews
export function useLawyerReviews() {
  return useMockQuery(
    ['lawyer-reviews'],
    () => mockApiService.getLawyerReviews()
  );
}

// Lawyer Notifications
export function useLawyerNotifications() {
  return useMockQuery(
    ['lawyer-notifications'],
    () => mockApiService.getLawyerNotifications(),
    { refetchInterval: 30 * 1000 }
  );
}

// Health check
export function useHealthCheck() {
  return useMockQuery(
    ['health-check'],
    () => mockApiService.healthCheck(),
    { staleTime: 60 * 1000 }
  );
}