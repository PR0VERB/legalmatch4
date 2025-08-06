import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../services/api';
import { mockApiService } from '../services/mockApi';
import { shouldUseMockApi } from '../config/mockConfig';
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
} from '../types';

// Query Keys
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

// Helper function to get the appropriate API service
const getApiService = () => {
  return shouldUseMockApi() ? mockApiService : apiService;
};

// Lawyer Hooks
export function useLawyers(filters: FilterOptions) {
  const api = getApiService();
  return useQuery({
    queryKey: [...queryKeys.lawyers, filters],
    queryFn: () => api.searchLawyers(filters),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useLawyer(lawyerId: string) {
  const api = getApiService();
  return useQuery({
    queryKey: queryKeys.lawyer(lawyerId),
    queryFn: () => api.getLawyer(lawyerId),
    enabled: !!lawyerId,
  });
}

export function useLawyerMatches(queryId: string) {
  const api = getApiService();
  return useQuery({
    queryKey: queryKeys.lawyerMatches(queryId),
    queryFn: () => api.getLawyerMatches(queryId),
    enabled: !!queryId,
  });
}

export function useLawyerAvailability(lawyerId: string, date: string) {
  const api = getApiService();
  return useQuery({
    queryKey: queryKeys.lawyerAvailability(lawyerId, date),
    queryFn: () => api.getLawyerAvailability(lawyerId, date),
    enabled: !!lawyerId && !!date,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}

// Practice Areas Hook
export function usePracticeAreas() {
  const api = getApiService();
  return useQuery({
    queryKey: queryKeys.practiceAreas,
    queryFn: () => api.getPracticeAreas(),
    staleTime: 30 * 60 * 1000, // 30 minutes
  });
}

// Legal Query Mutations
export function useSubmitLegalQuery() {
  const queryClient = useQueryClient();
  const api = getApiService();
  
  return useMutation({
    mutationFn: (query: LegalIntakeForm) => api.submitLegalQuery(query),
    onSuccess: () => {
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: queryKeys.lawyers });
    },
  });
}

// Consultation Hooks
export function useConsultations() {
  const api = getApiService();
  return useQuery({
    queryKey: queryKeys.consultations,
    queryFn: () => api.getConsultations(),
  });
}

export function useConsultation(consultationId: string) {
  const api = getApiService();
  return useQuery({
    queryKey: queryKeys.consultation(consultationId),
    queryFn: () => api.getConsultation(consultationId),
    enabled: !!consultationId,
  });
}

export function useBookConsultation() {
  const queryClient = useQueryClient();
  const api = getApiService();
  
  return useMutation({
    mutationFn: (bookingData: BookingForm) => api.bookConsultation(bookingData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.consultations });
    },
  });
}

export function useCancelConsultation() {
  const queryClient = useQueryClient();
  const api = getApiService();
  
  return useMutation({
    mutationFn: ({ consultationId, reason }: { consultationId: string; reason?: string }) =>
      api.cancelConsultation(consultationId, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.consultations });
    },
  });
}

// Chat Hooks
export function useChatSessions() {
  const api = getApiService();
  return useQuery({
    queryKey: queryKeys.chatSessions,
    queryFn: () => api.getChatSessions(),
  });
}

export function useChatSession(consultationId: string) {
  const api = getApiService();
  return useQuery({
    queryKey: queryKeys.chatSession(consultationId),
    queryFn: () => api.getChatSession(consultationId),
    enabled: !!consultationId,
  });
}

export function useMessages(consultationId: string, page: number = 1) {
  const api = getApiService();
  return useQuery({
    queryKey: [...queryKeys.messages(consultationId), page],
    queryFn: () => api.getMessages(consultationId, page),
    enabled: !!consultationId,
  });
}

export function useSendMessage() {
  const queryClient = useQueryClient();
  const api = getApiService();
  
  return useMutation({
    mutationFn: ({ consultationId, content }: { consultationId: string; content: string }) =>
      api.sendMessage(consultationId, content),
    onSuccess: (_, { consultationId }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.messages(consultationId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.chatSessions });
    },
  });
}

export function useMarkMessagesAsRead() {
  const queryClient = useQueryClient();
  const api = getApiService();
  
  return useMutation({
    mutationFn: (consultationId: string) => api.markMessagesAsRead(consultationId),
    onSuccess: (_, consultationId) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.chatSession(consultationId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.chatSessions });
    },
  });
}

// File Upload Hooks
export function useFiles(consultationId?: string) {
  const api = getApiService();
  return useQuery({
    queryKey: consultationId ? [...queryKeys.files, consultationId] : queryKeys.files,
    queryFn: () => api.getFiles(consultationId),
  });
}

export function useUploadFile() {
  const queryClient = useQueryClient();
  const api = getApiService();
  
  return useMutation({
    mutationFn: ({ file, consultationId }: { file: File; consultationId?: string }) =>
      api.uploadFile(file, consultationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.files });
    },
  });
}

export function useDeleteFile() {
  const queryClient = useQueryClient();
  const api = getApiService();
  
  return useMutation({
    mutationFn: (fileId: string) => api.deleteFile(fileId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.files });
    },
  });
}

// Payment Hooks
export function usePayments() {
  const api = getApiService();
  return useQuery({
    queryKey: queryKeys.payments,
    queryFn: () => api.getPayments(),
  });
}

export function useCreatePaymentIntent() {
  const api = getApiService();
  return useMutation({
    mutationFn: (consultationId: string) => api.createPaymentIntent(consultationId),
  });
}

export function useConfirmPayment() {
  const queryClient = useQueryClient();
  const api = getApiService();
  
  return useMutation({
    mutationFn: (paymentIntentId: string) => api.confirmPayment(paymentIntentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.payments });
      queryClient.invalidateQueries({ queryKey: queryKeys.consultations });
    },
  });
}

export function useRequestRefund() {
  const queryClient = useQueryClient();
  const api = getApiService();
  
  return useMutation({
    mutationFn: ({ paymentId, reason }: { paymentId: string; reason: string }) =>
      api.requestRefund(paymentId, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.payments });
    },
  });
}

// Review Hooks
export function useReviews(lawyerId?: string) {
  const api = getApiService();
  return useQuery({
    queryKey: queryKeys.reviews(lawyerId),
    queryFn: () => lawyerId ? api.getReviews(lawyerId) : api.getUserReviews(),
    enabled: !!lawyerId || lawyerId === undefined,
  });
}

export function useUserReviews() {
  const api = getApiService();
  return useQuery({
    queryKey: queryKeys.userReviews,
    queryFn: () => api.getUserReviews(),
  });
}

export function useSubmitReview() {
  const queryClient = useQueryClient();
  const api = getApiService();
  
  return useMutation({
    mutationFn: (reviewData: Omit<Review, 'id' | 'createdAt' | 'updatedAt'>) =>
      api.submitReview(reviewData),
    onSuccess: (_, reviewData) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.reviews(reviewData.lawyerId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.userReviews });
      queryClient.invalidateQueries({ queryKey: queryKeys.lawyer(reviewData.lawyerId) });
    },
  });
}

// Dispute Hooks
export function useDisputes() {
  const api = getApiService();
  return useQuery({
    queryKey: queryKeys.disputes,
    queryFn: () => api.getDisputes(),
  });
}

export function useCreateDispute() {
  const queryClient = useQueryClient();
  const api = getApiService();
  
  return useMutation({
    mutationFn: (disputeData: Omit<Dispute, 'id' | 'status' | 'createdAt' | 'updatedAt'>) =>
      api.createDispute(disputeData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.disputes });
    },
  });
}

// Notification Hooks
export function useNotifications() {
  const api = getApiService();
  return useQuery({
    queryKey: queryKeys.notifications,
    queryFn: () => api.getNotifications(),
    refetchInterval: 30 * 1000, // Refetch every 30 seconds
  });
}

export function useMarkNotificationAsRead() {
  const queryClient = useQueryClient();
  const api = getApiService();
  
  return useMutation({
    mutationFn: (notificationId: string) => api.markNotificationAsRead(notificationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications });
    },
  });
}

export function useMarkAllNotificationsAsRead() {
  const queryClient = useQueryClient();
  const api = getApiService();
  
  return useMutation({
    mutationFn: () => api.markAllNotificationsAsRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications });
    },
  });
}