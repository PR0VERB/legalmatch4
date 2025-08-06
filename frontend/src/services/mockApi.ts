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

// Import all mock data and helper functions
import {
  // Users
  mockUsers,
  getUserById,
  getClientUsers,
  getLawyerUsers,
  
  // Lawyers
  mockLawyers,
  mockPracticeAreas,
  mockLawyerProfiles,
  getLawyerById,
  getLawyersByPracticeArea,
  getAvailableLawyers,
  getPracticeAreaById,
  
  // Consultations
  mockConsultations,
  mockAvailabilitySlots,
  mockCalendarEvents,
  getConsultationById,
  getConsultationsByUserId,
  getConsultationsByLawyerId,
  getUpcomingConsultations,
  getConsultationsByStatus,
  getAvailabilityForDate,
  getCalendarEventsForLawyer,
  
  // Messages
  mockMessages,
  mockChatSessions,
  getMessagesByConsultationId,
  getChatSessionByConsultationId,
  getChatSessionsByUserId,
  getActiveChatSessions,
  getUnreadMessagesCount,
  getMessageById,
  getRecentMessages,
  
  // Legal Queries
  mockLegalQueries,
  mockLawyerMatches,
  mockLegalIntakeForms,
  getQueryById,
  getQueriesByUserId,
  getQueriesByStatus,
  getLawyerMatchesForQuery,
  simulateAIMatching,
  
  // Reviews
  mockReviews,
  mockDisputes,
  getReviewById,
  getReviewsByLawyerId,
  getReviewsByUserId,
  getReviewsByConsultationId,
  getAverageRatingForLawyer,
  getDisputeById,
  getDisputesByUserId,
  getDisputesByStatus,
  
  // Documents
  mockFileUploads,
  mockLawyerFileUploads,
  mockVerificationDocuments,
  getFileUploadById,
  getFileUploadsByUserId,
  getFileUploadsByConsultationId,
  getLawyerFileUploadById,
  getLawyerFileUploadsByUserId,
  getVerificationDocumentsByLawyerId,
  
  // Payments
  mockPayments,
  mockPaymentIntents,
  mockEarningTransactions,
  mockPayoutRequests,
  getPaymentById,
  getPaymentsByUserId,
  getPaymentsByConsultationId,
  getPaymentsByStatus,
  getEarningTransactionsByConsultationId,
  getPayoutRequestsByLawyerId,
  createMockPaymentIntent,
  
  // Onboarding
  mockLawyerOnboardingData,
  mockVerificationStatuses,
  mockLawyerAvailability,
  mockLawyerDashboardStats,
  getOnboardingDataByEmail,
  getVerificationStatusByLawyerId,
  getAvailabilityByLawyerId,
  getDashboardStatsByLawyerId,
  completeOnboarding,
} from '../data/mockData';

// Utility functions for realistic API simulation
const delay = (ms: number = 300) => new Promise(resolve => setTimeout(resolve, ms));

const randomDelay = (min: number = 200, max: number = 1000) => 
  delay(Math.floor(Math.random() * (max - min + 1)) + min);

const simulateError = (errorRate: number = 0.05) => {
  if (Math.random() < errorRate) {
    throw new Error('Simulated network error');
  }
};

const createApiResponse = <T>(data: T): ApiResponse<T> => ({
  data,
  success: true,
  message: 'Success',
});

const createPaginatedResponse = <T>(
  data: T[],
  page: number = 1,
  limit: number = 20
): PaginatedResponse<T> => {
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;
  const paginatedData = data.slice(startIndex, endIndex);
  
  return {
    data: paginatedData,
    pagination: {
      page,
      limit,
      total: data.length,
      totalPages: Math.ceil(data.length / limit),
    },
  };
};

// Generate unique IDs
const generateId = () => `mock_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

// Mock notification data
const mockNotifications: Notification[] = [
  {
    id: 'notif_1',
    userId: 'user_1',
    type: 'consultation_reminder',
    title: 'New Consultation Booked',
    message: 'You have a new consultation scheduled for tomorrow at 2:00 PM',
    isRead: false,
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    actionUrl: '/consultations/consultation_1',
  },
  {
    id: 'notif_2',
    userId: 'user_1',
    type: 'message_received',
    title: 'New Message',
    message: 'You have received a new message from your lawyer',
    isRead: false,
    createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    actionUrl: '/chat/consultation_1',
  },
];

class MockApiService {
  // Helper method to handle API responses with realistic delays
  private async handleResponse<T>(data: T, errorRate: number = 0.05): Promise<T> {
    await randomDelay();
    simulateError(errorRate);
    return data;
  }

  // Legal query and matching endpoints
  async submitLegalQuery(query: LegalIntakeForm): Promise<LegalQuery> {
    const practiceArea = query.practiceArea ? getPracticeAreaById(query.practiceArea) : undefined;
    const newQuery: LegalQuery = {
      id: generateId(),
      userId: 'user_1', // In real app, get from auth context
      description: query.description,
      practiceArea,
      confidence: 0.85,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    // Simulate AI matching
    setTimeout(() => {
      simulateAIMatching(newQuery.id);
    }, 2000);
    
    return this.handleResponse(newQuery);
  }

  async getLawyerMatches(queryId: string): Promise<LawyerMatch[]> {
    const matches = getLawyerMatchesForQuery(queryId);
    return this.handleResponse(matches);
  }

  async searchLawyers(filters: FilterOptions): Promise<PaginatedResponse<Lawyer>> {
    let filteredLawyers = [...mockLawyers];
    
    // Apply filters
    if (filters.practiceAreas && filters.practiceAreas.length > 0) {
      filteredLawyers = filteredLawyers.filter(lawyer =>
        lawyer.practiceAreas.some(area => filters.practiceAreas.includes(area.id))
      );
    }
    
    if (filters.rating) {
      filteredLawyers = filteredLawyers.filter(lawyer =>
        lawyer.rating >= filters.rating
      );
    }
    
    if (filters.priceRange) {
      filteredLawyers = filteredLawyers.filter(lawyer =>
        lawyer.hourlyRate >= filters.priceRange.min && lawyer.hourlyRate <= filters.priceRange.max
      );
    }
    
    // Apply sorting
    if (filters.sortBy) {
      filteredLawyers.sort((a, b) => {
        switch (filters.sortBy) {
          case 'rating':
            return filters.sortOrder === 'desc' ? b.rating - a.rating : a.rating - b.rating;
          case 'price':
            return filters.sortOrder === 'desc' ? b.hourlyRate - a.hourlyRate : a.hourlyRate - b.hourlyRate;
          case 'experience':
            return filters.sortOrder === 'desc' ? b.experience - a.experience : a.experience - b.experience;
          case 'response_time':
            return filters.sortOrder === 'desc' ? b.responseTime - a.responseTime : a.responseTime - b.responseTime;
          default:
            return 0;
        }
      });
    }
    
    const response = createPaginatedResponse(
      filteredLawyers,
      1, // Default page
      20 // Default limit
    );
    
    return this.handleResponse(response);
  }

  async getLawyer(lawyerId: string): Promise<Lawyer> {
    const lawyer = getLawyerById(lawyerId);
    if (!lawyer) {
      throw new Error(`Lawyer with ID ${lawyerId} not found`);
    }
    return this.handleResponse(lawyer);
  }

  async getLawyerAvailability(lawyerId: string, date: string): Promise<AvailabilitySlot[]> {
    const availability = getAvailabilityForDate(date);
    if (!availability) {
      return this.handleResponse([]);
    }
    // Filter by lawyer if needed (mock data might not have lawyerId field)
    return this.handleResponse([availability]);
  }

  // Practice areas
  async getPracticeAreas(): Promise<PracticeArea[]> {
    return this.handleResponse(mockPracticeAreas);
  }

  // Consultation endpoints
  async bookConsultation(bookingData: BookingForm): Promise<Consultation> {
    const lawyer = getLawyerById(bookingData.lawyerId);
    if (!lawyer) {
      throw new Error(`Lawyer with ID ${bookingData.lawyerId} not found`);
    }
    
    const newConsultation: Consultation = {
      id: generateId(),
      userId: 'user_1', // In real app, get from auth context
      lawyerId: bookingData.lawyerId,
      lawyer,
      queryId: generateId(),
      scheduledAt: `${bookingData.date}T${bookingData.timeSlot}:00.000Z`,
      duration: 60,
      status: 'scheduled',
      meetingType: bookingData.meetingType,
      meetingLink: bookingData.meetingType === 'virtual' ? 'https://meet.example.com/room123' : undefined,
      notes: bookingData.notes,
      fee: lawyer.consultationFee,
      paymentStatus: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    return this.handleResponse(newConsultation);
  }

  async getConsultations(): Promise<Consultation[]> {
    // In a real app, this would filter by current user
    return this.handleResponse(mockConsultations);
  }

  async getConsultation(consultationId: string): Promise<Consultation> {
    const consultation = getConsultationById(consultationId);
    if (!consultation) {
      throw new Error(`Consultation with ID ${consultationId} not found`);
    }
    return this.handleResponse(consultation);
  }

  async updateConsultation(consultationId: string, updates: Partial<Consultation>): Promise<Consultation> {
    const consultation = getConsultationById(consultationId);
    if (!consultation) {
      throw new Error(`Consultation with ID ${consultationId} not found`);
    }
    
    const updatedConsultation = {
      ...consultation,
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    
    return this.handleResponse(updatedConsultation);
  }

  async cancelConsultation(consultationId: string, reason?: string): Promise<void> {
    await this.updateConsultation(consultationId, {
      status: 'cancelled',
      notes: reason ? `Cancelled: ${reason}` : 'Cancelled by user',
    });
  }

  // Chat and messaging endpoints
  async getChatSessions(): Promise<ChatSession[]> {
    return this.handleResponse(mockChatSessions);
  }

  async getChatSession(consultationId: string): Promise<ChatSession> {
    const session = getChatSessionByConsultationId(consultationId);
    if (!session) {
      throw new Error(`Chat session for consultation ${consultationId} not found`);
    }
    return this.handleResponse(session);
  }

  async getMessages(consultationId: string, page: number = 1): Promise<PaginatedResponse<Message>> {
    const messages = getMessagesByConsultationId(consultationId);
    const response = createPaginatedResponse(messages, page, 50);
    return this.handleResponse(response);
  }

  async sendMessage(consultationId: string, content: string): Promise<Message> {
    const newMessage: Message = {
      id: generateId(),
      consultationId,
      senderId: 'user_1', // In real app, get from auth context
      senderType: 'user',
      content,
      messageType: 'text',
      isEncrypted: false,
      createdAt: new Date().toISOString(),
    };
    
    // Simulate lawyer response after a delay
    setTimeout(async () => {
      const lawyerResponse: Message = {
        id: generateId(),
        consultationId,
        senderId: 'lawyer_1',
        senderType: 'lawyer',
        content: 'Thank you for your message. I\'ll review this and get back to you shortly.',
        messageType: 'text',
        isEncrypted: false,
        createdAt: new Date().toISOString(),
      };
    }, 3000 + Math.random() * 5000);
    
    return this.handleResponse(newMessage);
  }

  async markMessagesAsRead(consultationId: string): Promise<void> {
    await randomDelay(100, 300);
    // In real implementation, would update message read status
  }

  // File upload endpoints
  async uploadFile(file: File, consultationId?: string): Promise<FileUpload> {
    // Simulate file upload progress
    await delay(1000 + Math.random() * 2000);
    
    const newFile: FileUpload = {
      id: generateId(),
      userId: 'user_1',
      consultationId,
      fileName: file.name,
      originalName: file.name,
      fileSize: file.size,
      mimeType: file.type,
      url: `https://mock-storage.example.com/files/${generateId()}_${file.name}`,
      isEncrypted: false,
      uploadedAt: new Date().toISOString(),
    };
    
    return this.handleResponse(newFile);
  }

  async getFiles(consultationId?: string): Promise<FileUpload[]> {
    let files = mockFileUploads;
    if (consultationId) {
      files = getFileUploadsByConsultationId(consultationId);
    }
    return this.handleResponse(files);
  }

  async deleteFile(fileId: string): Promise<void> {
    const file = getFileUploadById(fileId);
    if (!file) {
      throw new Error(`File with ID ${fileId} not found`);
    }
    await randomDelay(200, 500);
  }

  // Payment endpoints
  async createPaymentIntent(consultationId: string): Promise<PaymentIntent> {
    const consultation = getConsultationById(consultationId);
    if (!consultation) {
      throw new Error(`Consultation with ID ${consultationId} not found`);
    }
    
    const lawyer = getLawyerById(consultation.lawyerId);
    const amount = lawyer ? lawyer.hourlyRate * (consultation.duration / 60) : 150;
    
    const paymentIntent = createMockPaymentIntent(amount, consultationId);
    return this.handleResponse(paymentIntent);
  }

  async confirmPayment(paymentIntentId: string): Promise<Payment> {
    // Simulate payment processing
    await delay(2000 + Math.random() * 3000);
    
    const payment: Payment = {
      id: generateId(),
      userId: 'user_1',
      consultationId: 'consultation_1',
      amount: 150,
      currency: 'USD',
      status: Math.random() > 0.1 ? 'completed' : 'failed', // 90% success rate
      paymentMethod: 'stripe',
      paymentIntentId: paymentIntentId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    if (payment.status === 'failed') {
      throw new Error('Payment failed. Please try again.');
    }
    
    return this.handleResponse(payment);
  }

  async getPayments(): Promise<Payment[]> {
    return this.handleResponse(mockPayments);
  }

  async requestRefund(paymentId: string, reason: string): Promise<void> {
    const payment = getPaymentById(paymentId);
    if (!payment) {
      throw new Error(`Payment with ID ${paymentId} not found`);
    }
    await randomDelay(500, 1500);
  }

  // Review and rating endpoints
  async submitReview(reviewData: Omit<Review, 'id' | 'createdAt' | 'updatedAt'>): Promise<Review> {
    const newReview: Review = {
      ...reviewData,
      id: generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    return this.handleResponse(newReview);
  }

  async getReviews(lawyerId: string): Promise<Review[]> {
    const reviews = getReviewsByLawyerId(lawyerId);
    return this.handleResponse(reviews);
  }

  async getUserReviews(): Promise<Review[]> {
    // In real app, would get current user ID from auth context
    const reviews = getReviewsByUserId('user_1');
    return this.handleResponse(reviews);
  }

  // Dispute endpoints
  async createDispute(disputeData: Omit<Dispute, 'id' | 'status' | 'createdAt' | 'updatedAt'>): Promise<Dispute> {
    const newDispute: Dispute = {
      ...disputeData,
      id: generateId(),
      status: 'open',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    return this.handleResponse(newDispute);
  }

  async getDisputes(): Promise<Dispute[]> {
    return this.handleResponse(mockDisputes);
  }

  async updateDispute(disputeId: string, updates: Partial<Dispute>): Promise<Dispute> {
    const dispute = getDisputeById(disputeId);
    if (!dispute) {
      throw new Error(`Dispute with ID ${disputeId} not found`);
    }
    
    const updatedDispute = {
      ...dispute,
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    
    return this.handleResponse(updatedDispute);
  }

  // Notification endpoints
  async getNotifications(): Promise<Notification[]> {
    return this.handleResponse(mockNotifications);
  }

  async markNotificationAsRead(notificationId: string): Promise<void> {
    const notification = mockNotifications.find(n => n.id === notificationId);
    if (notification) {
      notification.isRead = true;
    }
    await randomDelay(100, 300);
  }

  async markAllNotificationsAsRead(): Promise<void> {
    mockNotifications.forEach(notification => {
      notification.isRead = true;
    });
    await randomDelay(200, 500);
  }

  // Health check
  async healthCheck(): Promise<{ status: string; timestamp: string }> {
    return this.handleResponse({
      status: 'healthy',
      timestamp: new Date().toISOString(),
    });
  }

  // ===== LAWYER-SPECIFIC ENDPOINTS =====

  // Lawyer Onboarding
  async completeOnboarding(data: LawyerOnboardingData): Promise<any> {
    // Simulate file processing time
    await delay(3000 + Math.random() * 2000);
    
    const result = completeOnboarding(data);
    return this.handleResponse(result);
  }

  // Lawyer Dashboard
  async getLawyerDashboardStats(): Promise<LawyerDashboardStats> {
    // In real app, would get current lawyer ID from auth context
    const stats = getDashboardStatsByLawyerId('lawyer_1');
    if (!stats) {
      // Return default stats if none found
      const defaultStats: LawyerDashboardStats = {
        totalEarnings: 0,
        monthlyEarnings: 0,
        totalConsultations: 0,
        monthlyConsultations: 0,
        averageRating: 0,
        responseTime: 0,
        upcomingConsultations: [],
        recentMessages: [],
        pendingReviews: 0,
        conversionRate: 0,
        chartData: {
          earnings: [],
          consultations: [],
        },
      };
      return this.handleResponse(defaultStats);
    }
    return this.handleResponse(stats);
  }

  // Lawyer Availability
  async getLawyerAvailabilitySlots(): Promise<LawyerAvailability[]> {
    // In real app, would get current lawyer ID from auth context
    const availability = getAvailabilityByLawyerId('lawyer_1');
    return this.handleResponse(availability);
  }

  async updateLawyerAvailability(availability: LawyerAvailability[]): Promise<LawyerAvailability[]> {
    await randomDelay(300, 800);
    return this.handleResponse(availability);
  }

  async getCalendarEvents(startDate: string, endDate: string): Promise<CalendarEvent[]> {
    // In real app, would get current lawyer ID from auth context
    const events = getCalendarEventsForLawyer('lawyer_1', startDate, endDate);
    return this.handleResponse(events);
  }

  // Lawyer Client Management
  async getLawyerClients(): Promise<LawyerClient[]> {
    // Mock lawyer clients based on consultations
    const consultations = getConsultationsByLawyerId('lawyer_1');
    const clients: LawyerClient[] = consultations.map(consultation => {
      const user = getUserById(consultation.userId);
      return {
        id: user?.id || consultation.userId,
        userId: consultation.userId,
        firstName: user?.firstName || 'Unknown',
        lastName: user?.lastName || 'Client',
        email: user?.email || 'unknown@example.com',
        phone: user?.phone,
        totalConsultations: 1,
        totalSpent: 150,
        lastConsultation: consultation.scheduledAt,
        status: 'active',
        notes: [],
        tags: [],
        createdAt: consultation.createdAt,
      };
    });
    
    return this.handleResponse(clients);
  }

  async getLawyerClient(clientId: string): Promise<LawyerClient> {
    const clients = await this.getLawyerClients();
    const client = clients.find(c => c.id === clientId);
    if (!client) {
      throw new Error(`Client with ID ${clientId} not found`);
    }
    return this.handleResponse(client);
  }

  async addClientNote(clientId: string, note: Omit<LawyerNote, 'id' | 'createdAt' | 'updatedAt'>): Promise<LawyerNote> {
    const newNote: LawyerNote = {
      ...note,
      id: generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    return this.handleResponse(newNote);
  }

  async updateClientNote(clientId: string, noteId: string, note: Partial<LawyerNote>): Promise<LawyerNote> {
    const updatedNote: LawyerNote = {
      id: noteId,
      content: note.content || 'Updated note',
      isPrivate: note.isPrivate || false,
      createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    return this.handleResponse(updatedNote);
  }

  // Client Intake
  async getClientIntakeSummaries(): Promise<ClientIntakeSummary[]> {
    const summaries: ClientIntakeSummary[] = mockLegalQueries.slice(0, 5).map(query => ({
      consultationId: generateId(),
      clientId: query.userId,
      practiceArea: query.practiceArea?.name || 'General',
      urgency: 'medium' as const,
      description: query.description,
      budget: { min: 100, max: 500 },
      documents: [],
      createdAt: query.createdAt,
    }));
    
    return this.handleResponse(summaries);
  }

  // Lawyer Consultations
  async getLawyerConsultations(status?: string): Promise<Consultation[]> {
    let consultations = getConsultationsByLawyerId('lawyer_1');
    if (status) {
      consultations = consultations.filter(c => c.status === status);
    }
    return this.handleResponse(consultations);
  }

  async acceptConsultation(consultationId: string): Promise<Consultation> {
    return this.updateConsultation(consultationId, { status: 'scheduled' });
  }

  async startConsultation(consultationId: string): Promise<Consultation> {
    return this.updateConsultation(consultationId, { status: 'in_progress' });
  }

  async completeConsultation(consultationId: string, notes?: string): Promise<Consultation> {
    return this.updateConsultation(consultationId, { 
      status: 'completed',
      notes: notes || 'Consultation completed successfully'
    });
  }

  // Lawyer Earnings
  async getLawyerEarnings(): Promise<LawyerEarnings> {
    const earnings: LawyerEarnings = {
      totalEarnings: 15750.00,
      pendingPayouts: 890.25,
      completedConsultations: 45,
      averageRating: 4.8,
      monthlyEarnings: [
        { month: '2024-01', earnings: 2890.50, consultations: 12, averageRate: 175 },
        { month: '2024-02', earnings: 3250.75, consultations: 15, averageRate: 175 },
      ],
      recentTransactions: [],
    };
    
    return this.handleResponse(earnings);
  }

  async getEarningTransactions(page: number = 1, limit: number = 20): Promise<PaginatedResponse<EarningTransaction>> {
    const transactions = getEarningTransactionsByConsultationId('consultation_1');
    const response = createPaginatedResponse(transactions, page, limit);
    return this.handleResponse(response);
  }

  async requestPayout(amount: number, bankDetails: any): Promise<PayoutRequest> {
    const payoutRequest: PayoutRequest = {
      id: generateId(),
      lawyerId: 'lawyer_1',
      amount,
      bankDetails,
      status: 'pending',
      requestedAt: new Date().toISOString(),
      processedAt: undefined,
    };
    
    return this.handleResponse(payoutRequest);
  }

  async getPayoutRequests(): Promise<PayoutRequest[]> {
    const requests = getPayoutRequestsByLawyerId('lawyer_1');
    return this.handleResponse(requests);
  }

  // Lawyer Verification
  async getVerificationStatus(): Promise<VerificationStatus> {
    const status = getVerificationStatusByLawyerId('lawyer_1');
    if (!status) {
      const defaultStatus: VerificationStatus = {
        overall: 'pending',
        documents: {
          lpcCertificate: 'pending',
          idDocument: 'pending',
          qualifications: 'pending',
        },
        profileReview: 'pending',
        canAcceptClients: false,
      };
      return this.handleResponse(defaultStatus);
    }
    return this.handleResponse(status);
  }

  async uploadVerificationDocument(documentType: string, file: File): Promise<VerificationDocument> {
    await delay(1500 + Math.random() * 1000);
    
    const document: VerificationDocument = {
      id: generateId(),
      lawyerId: 'lawyer_1',
      documentType: documentType as any,
      fileName: file.name,
      fileUrl: `https://mock-storage.example.com/verification/${generateId()}_${file.name}`,
      status: 'pending',
      uploadedAt: new Date().toISOString(),
      reviewedAt: undefined,
      reviewNotes: undefined,
    };
    
    return this.handleResponse(document);
  }

  async getVerificationDocuments(): Promise<VerificationDocument[]> {
    const documents = getVerificationDocumentsByLawyerId('lawyer_1');
    return this.handleResponse(documents);
  }

  // Lawyer File Management
  async uploadLawyerFile(file: File, category: string, isPublic: boolean = false, description?: string): Promise<LawyerFileUpload> {
    await delay(1000 + Math.random() * 2000);
    
    const lawyerFile: LawyerFileUpload = {
      id: generateId(),
      userId: 'lawyer_1',
      consultationId: undefined,
      fileName: file.name,
      originalName: file.name,
      fileSize: file.size,
      mimeType: file.type,
      url: `https://mock-storage.example.com/lawyer-files/${generateId()}_${file.name}`,
      isEncrypted: false,
      uploadedAt: new Date().toISOString(),
      category: category as any,
      isPublic,
      description,
    };
    
    return this.handleResponse(lawyerFile);
  }

  async getLawyerFiles(category?: string): Promise<LawyerFileUpload[]> {
    let files = getLawyerFileUploadsByUserId('lawyer_1');
    if (category) {
      files = files.filter(file => file.category === category);
    }
    return this.handleResponse(files);
  }

  // Data Export
  async exportData(request: ExportRequest): Promise<Blob> {
    await delay(2000 + Math.random() * 3000);
    
    // Create mock CSV data
    const csvData = 'Date,Type,Amount,Description\n2024-01-01,Consultation,150.00,Legal consultation\n2024-01-02,Consultation,200.00,Contract review';
    const blob = new Blob([csvData], { type: 'text/csv' });
    
    return this.handleResponse(blob);
  }

  // Lawyer Chat
  async getLawyerChatSessions(): Promise<ChatSession[]> {
    const sessions = getChatSessionsByUserId('lawyer_1');
    return this.handleResponse(sessions);
  }

  async sendLawyerMessage(consultationId: string, content: string): Promise<Message> {
    const newMessage: Message = {
      id: generateId(),
      consultationId,
      senderId: 'lawyer_1',
      senderType: 'lawyer',
      content,
      messageType: 'text',
      isEncrypted: false,
      createdAt: new Date().toISOString(),
    };
    
    return this.handleResponse(newMessage);
  }

  // Lawyer Reviews
  async getLawyerReviews(): Promise<Review[]> {
    const reviews = getReviewsByLawyerId('lawyer_1');
    return this.handleResponse(reviews);
  }

  // Lawyer Notifications
  async getLawyerNotifications(): Promise<Notification[]> {
    return this.handleResponse(mockNotifications);
  }
}

// Create and export a singleton instance
export const mockApiService = new MockApiService();
export default mockApiService;