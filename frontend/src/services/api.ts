import axios from 'axios';
import type { AxiosInstance, AxiosResponse } from 'axios';
import type {
  ApiResponse,
  PaginatedResponse,
  Lawyer,
  LawyerMatch,
  LegalQuery,
  Consultation,
  AvailabilitySlot,
  Message,
  ChatSession,
  FileUpload,
  Payment,
  PaymentIntent,
  Review,
  Dispute,
  PracticeArea,
  Notification,
  LegalIntakeForm,
  BookingForm,
  FilterOptions,
  // Lawyer-specific types
  LawyerOnboardingData,
  LawyerProfile,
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

// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api/v1';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  // Helper method to handle API responses
  private handleResponse<T>(response: AxiosResponse<ApiResponse<T>>): T {
    return response.data.data;
  }

  // Legal query and matching endpoints
  async submitLegalQuery(query: LegalIntakeForm): Promise<LegalQuery> {
    const response = await this.api.post<ApiResponse<LegalQuery>>('/matching/query', query);
    return this.handleResponse(response);
  }

  async getLawyerMatches(queryId: string): Promise<LawyerMatch[]> {
    const response = await this.api.get<ApiResponse<LawyerMatch[]>>(`/matching/matches/${queryId}`);
    return this.handleResponse(response);
  }

  async searchLawyers(filters: FilterOptions): Promise<PaginatedResponse<Lawyer>> {
    const response = await this.api.get<PaginatedResponse<Lawyer>>('/lawyers/search', {
      params: filters,
    });
    return response.data;
  }

  async getLawyer(lawyerId: string): Promise<Lawyer> {
    const response = await this.api.get<ApiResponse<Lawyer>>(`/lawyers/${lawyerId}`);
    return this.handleResponse(response);
  }

  async getLawyerAvailability(lawyerId: string, date: string): Promise<AvailabilitySlot[]> {
    const response = await this.api.get<ApiResponse<AvailabilitySlot[]>>(
      `/lawyers/${lawyerId}/availability`,
      { params: { date } }
    );
    return this.handleResponse(response);
  }

  // Practice areas
  async getPracticeAreas(): Promise<PracticeArea[]> {
    const response = await this.api.get<ApiResponse<PracticeArea[]>>('/practice-areas');
    return this.handleResponse(response);
  }

  // Consultation endpoints
  async bookConsultation(bookingData: BookingForm): Promise<Consultation> {
    const response = await this.api.post<ApiResponse<Consultation>>('/consultations', bookingData);
    return this.handleResponse(response);
  }

  async getConsultations(): Promise<Consultation[]> {
    const response = await this.api.get<ApiResponse<Consultation[]>>('/consultations');
    return this.handleResponse(response);
  }

  async getConsultation(consultationId: string): Promise<Consultation> {
    const response = await this.api.get<ApiResponse<Consultation>>(`/consultations/${consultationId}`);
    return this.handleResponse(response);
  }

  async updateConsultation(consultationId: string, updates: Partial<Consultation>): Promise<Consultation> {
    const response = await this.api.put<ApiResponse<Consultation>>(
      `/consultations/${consultationId}`,
      updates
    );
    return this.handleResponse(response);
  }

  async cancelConsultation(consultationId: string, reason?: string): Promise<void> {
    await this.api.post(`/consultations/${consultationId}/cancel`, { reason });
  }

  // Chat and messaging endpoints
  async getChatSessions(): Promise<ChatSession[]> {
    const response = await this.api.get<ApiResponse<ChatSession[]>>('/chat/sessions');
    return this.handleResponse(response);
  }

  async getChatSession(consultationId: string): Promise<ChatSession> {
    const response = await this.api.get<ApiResponse<ChatSession>>(`/chat/sessions/${consultationId}`);
    return this.handleResponse(response);
  }

  async getMessages(consultationId: string, page: number = 1): Promise<PaginatedResponse<Message>> {
    const response = await this.api.get<PaginatedResponse<Message>>(
      `/chat/sessions/${consultationId}/messages`,
      { params: { page } }
    );
    return response.data;
  }

  async sendMessage(consultationId: string, content: string): Promise<Message> {
    const response = await this.api.post<ApiResponse<Message>>(
      `/chat/sessions/${consultationId}/messages`,
      { content }
    );
    return this.handleResponse(response);
  }

  async markMessagesAsRead(consultationId: string): Promise<void> {
    await this.api.post(`/chat/sessions/${consultationId}/read`);
  }

  // File upload endpoints
  async uploadFile(file: File, consultationId?: string): Promise<FileUpload> {
    const formData = new FormData();
    formData.append('file', file);
    if (consultationId) {
      formData.append('consultationId', consultationId);
    }

    const response = await this.api.post<ApiResponse<FileUpload>>('/files/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return this.handleResponse(response);
  }

  async getFiles(consultationId?: string): Promise<FileUpload[]> {
    const response = await this.api.get<ApiResponse<FileUpload[]>>('/files', {
      params: consultationId ? { consultationId } : {},
    });
    return this.handleResponse(response);
  }

  async deleteFile(fileId: string): Promise<void> {
    await this.api.delete(`/files/${fileId}`);
  }

  // Payment endpoints
  async createPaymentIntent(consultationId: string): Promise<PaymentIntent> {
    const response = await this.api.post<ApiResponse<PaymentIntent>>(
      `/payments/create-intent`,
      { consultationId }
    );
    return this.handleResponse(response);
  }

  async confirmPayment(paymentIntentId: string): Promise<Payment> {
    const response = await this.api.post<ApiResponse<Payment>>(
      `/payments/confirm`,
      { paymentIntentId }
    );
    return this.handleResponse(response);
  }

  async getPayments(): Promise<Payment[]> {
    const response = await this.api.get<ApiResponse<Payment[]>>('/payments');
    return this.handleResponse(response);
  }

  async requestRefund(paymentId: string, reason: string): Promise<void> {
    await this.api.post(`/payments/${paymentId}/refund`, { reason });
  }

  // Review and rating endpoints
  async submitReview(reviewData: Omit<Review, 'id' | 'createdAt' | 'updatedAt'>): Promise<Review> {
    const response = await this.api.post<ApiResponse<Review>>('/reviews', reviewData);
    return this.handleResponse(response);
  }

  async getReviews(lawyerId: string): Promise<Review[]> {
    const response = await this.api.get<ApiResponse<Review[]>>(`/reviews/lawyer/${lawyerId}`);
    return this.handleResponse(response);
  }

  async getUserReviews(): Promise<Review[]> {
    const response = await this.api.get<ApiResponse<Review[]>>('/reviews/user');
    return this.handleResponse(response);
  }

  // Dispute endpoints
  async createDispute(disputeData: Omit<Dispute, 'id' | 'status' | 'createdAt' | 'updatedAt'>): Promise<Dispute> {
    const response = await this.api.post<ApiResponse<Dispute>>('/disputes', disputeData);
    return this.handleResponse(response);
  }

  async getDisputes(): Promise<Dispute[]> {
    const response = await this.api.get<ApiResponse<Dispute[]>>('/disputes');
    return this.handleResponse(response);
  }

  async updateDispute(disputeId: string, updates: Partial<Dispute>): Promise<Dispute> {
    const response = await this.api.put<ApiResponse<Dispute>>(`/disputes/${disputeId}`, updates);
    return this.handleResponse(response);
  }

  // Notification endpoints
  async getNotifications(): Promise<Notification[]> {
    const response = await this.api.get<ApiResponse<Notification[]>>('/notifications');
    return this.handleResponse(response);
  }

  async markNotificationAsRead(notificationId: string): Promise<void> {
    await this.api.post(`/notifications/${notificationId}/read`);
  }

  async markAllNotificationsAsRead(): Promise<void> {
    await this.api.post('/notifications/read-all');
  }

  // Health check
  async healthCheck(): Promise<{ status: string; timestamp: string }> {
    const response = await this.api.get<ApiResponse<{ status: string; timestamp: string }>>('/health');
    return this.handleResponse(response);
  }

  // ===== LAWYER-SPECIFIC ENDPOINTS =====

  // Lawyer Onboarding
  async completeOnboarding(data: LawyerOnboardingData): Promise<any> {
    const formData = new FormData();
    
    // Add basic info
    Object.entries(data.basicInfo).forEach(([key, value]) => {
      if (value instanceof File) {
        formData.append(key, value);
      } else if (value !== undefined) {
        formData.append(key, String(value));
      }
    });

    // Add other data as JSON
    formData.append('professionalDetails', JSON.stringify(data.professionalDetails));
    formData.append('practiceAreas', JSON.stringify(data.practiceAreas));
    formData.append('ratesAndAvailability', JSON.stringify(data.ratesAndAvailability));
    formData.append('profileReview', JSON.stringify(data.profileReview));

    // Add documents
    Object.entries(data.documents).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        value.forEach((file, index) => {
          formData.append(`${key}[${index}]`, file);
        });
      } else if (value instanceof File) {
        formData.append(key, value);
      }
    });

    const response = await this.api.post<ApiResponse<any>>('/lawyers/onboarding/complete', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return this.handleResponse(response);
  }

  // Lawyer Dashboard
  async getLawyerDashboardStats(): Promise<LawyerDashboardStats> {
    const response = await this.api.get<ApiResponse<LawyerDashboardStats>>('/lawyers/dashboard/stats');
    return this.handleResponse(response);
  }

  // Lawyer Availability
  async getLawyerAvailabilitySlots(): Promise<LawyerAvailability[]> {
    const response = await this.api.get<ApiResponse<LawyerAvailability[]>>('/lawyers/availability');
    return this.handleResponse(response);
  }

  async updateLawyerAvailability(availability: LawyerAvailability[]): Promise<LawyerAvailability[]> {
    const response = await this.api.put<ApiResponse<LawyerAvailability[]>>(
      '/lawyers/availability',
      { availability }
    );
    return this.handleResponse(response);
  }

  async getCalendarEvents(startDate: string, endDate: string): Promise<CalendarEvent[]> {
    const response = await this.api.get<ApiResponse<CalendarEvent[]>>('/lawyers/calendar', {
      params: { startDate, endDate },
    });
    return this.handleResponse(response);
  }

  // Lawyer Client Management
  async getLawyerClients(): Promise<LawyerClient[]> {
    const response = await this.api.get<ApiResponse<LawyerClient[]>>('/lawyers/clients');
    return this.handleResponse(response);
  }

  async getLawyerClient(clientId: string): Promise<LawyerClient> {
    const response = await this.api.get<ApiResponse<LawyerClient>>(`/lawyers/clients/${clientId}`);
    return this.handleResponse(response);
  }

  async addClientNote(clientId: string, note: Omit<LawyerNote, 'id' | 'createdAt' | 'updatedAt'>): Promise<LawyerNote> {
    const response = await this.api.post<ApiResponse<LawyerNote>>(
      `/lawyers/clients/${clientId}/notes`,
      note
    );
    return this.handleResponse(response);
  }

  async updateClientNote(clientId: string, noteId: string, note: Partial<LawyerNote>): Promise<LawyerNote> {
    const response = await this.api.put<ApiResponse<LawyerNote>>(
      `/lawyers/clients/${clientId}/notes/${noteId}`,
      note
    );
    return this.handleResponse(response);
  }

  // Client Intake
  async getClientIntakeSummaries(): Promise<ClientIntakeSummary[]> {
    const response = await this.api.get<ApiResponse<ClientIntakeSummary[]>>('/lawyers/intake-summaries');
    return this.handleResponse(response);
  }

  // Lawyer Consultations
  async getLawyerConsultations(status?: string): Promise<Consultation[]> {
    const response = await this.api.get<ApiResponse<Consultation[]>>('/lawyers/consultations', {
      params: status ? { status } : {},
    });
    return this.handleResponse(response);
  }

  async acceptConsultation(consultationId: string): Promise<Consultation> {
    const response = await this.api.post<ApiResponse<Consultation>>(
      `/lawyers/consultations/${consultationId}/accept`
    );
    return this.handleResponse(response);
  }

  async startConsultation(consultationId: string): Promise<Consultation> {
    const response = await this.api.post<ApiResponse<Consultation>>(
      `/lawyers/consultations/${consultationId}/start`
    );
    return this.handleResponse(response);
  }

  async completeConsultation(consultationId: string, notes?: string): Promise<Consultation> {
    const response = await this.api.post<ApiResponse<Consultation>>(
      `/lawyers/consultations/${consultationId}/complete`,
      { notes }
    );
    return this.handleResponse(response);
  }

  // Lawyer Earnings
  async getLawyerEarnings(): Promise<LawyerEarnings> {
    const response = await this.api.get<ApiResponse<LawyerEarnings>>('/lawyers/earnings');
    return this.handleResponse(response);
  }

  async getEarningTransactions(page: number = 1, limit: number = 20): Promise<PaginatedResponse<EarningTransaction>> {
    const response = await this.api.get<PaginatedResponse<EarningTransaction>>('/lawyers/earnings/transactions', {
      params: { page, limit },
    });
    return response.data;
  }

  async requestPayout(amount: number, bankDetails: any): Promise<PayoutRequest> {
    const response = await this.api.post<ApiResponse<PayoutRequest>>('/lawyers/earnings/payout', {
      amount,
      bankDetails,
    });
    return this.handleResponse(response);
  }

  async getPayoutRequests(): Promise<PayoutRequest[]> {
    const response = await this.api.get<ApiResponse<PayoutRequest[]>>('/lawyers/earnings/payouts');
    return this.handleResponse(response);
  }

  // Lawyer Verification
  async getVerificationStatus(): Promise<VerificationStatus> {
    const response = await this.api.get<ApiResponse<VerificationStatus>>('/lawyers/verification/status');
    return this.handleResponse(response);
  }

  async uploadVerificationDocument(documentType: string, file: File): Promise<VerificationDocument> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('documentType', documentType);

    const response = await this.api.post<ApiResponse<VerificationDocument>>(
      '/lawyers/verification/documents',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return this.handleResponse(response);
  }

  async getVerificationDocuments(): Promise<VerificationDocument[]> {
    const response = await this.api.get<ApiResponse<VerificationDocument[]>>('/lawyers/verification/documents');
    return this.handleResponse(response);
  }

  // Lawyer File Management
  async uploadLawyerFile(file: File, category: string, isPublic: boolean = false, description?: string): Promise<LawyerFileUpload> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('category', category);
    formData.append('isPublic', String(isPublic));
    if (description) {
      formData.append('description', description);
    }

    const response = await this.api.post<ApiResponse<LawyerFileUpload>>('/lawyers/files', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return this.handleResponse(response);
  }

  async getLawyerFiles(category?: string): Promise<LawyerFileUpload[]> {
    const response = await this.api.get<ApiResponse<LawyerFileUpload[]>>('/lawyers/files', {
      params: category ? { category } : {},
    });
    return this.handleResponse(response);
  }

  // Data Export
  async exportData(request: ExportRequest): Promise<Blob> {
    const response = await this.api.post('/lawyers/export', request, {
      responseType: 'blob',
    });
    return response.data;
  }

  // Lawyer Chat
  async getLawyerChatSessions(): Promise<ChatSession[]> {
    const response = await this.api.get<ApiResponse<ChatSession[]>>('/lawyers/chat/sessions');
    return this.handleResponse(response);
  }

  async sendLawyerMessage(consultationId: string, content: string): Promise<Message> {
    const response = await this.api.post<ApiResponse<Message>>(
      `/lawyers/chat/sessions/${consultationId}/messages`,
      { content }
    );
    return this.handleResponse(response);
  }

  // Lawyer Reviews
  async getLawyerReviews(): Promise<Review[]> {
    const response = await this.api.get<ApiResponse<Review[]>>('/lawyers/reviews');
    return this.handleResponse(response);
  }

  // Lawyer Notifications
  async getLawyerNotifications(): Promise<Notification[]> {
    const response = await this.api.get<ApiResponse<Notification[]>>('/lawyers/notifications');
    return this.handleResponse(response);
  }
}

// Create and export a singleton instance
export const apiService = new ApiService();
export default apiService;