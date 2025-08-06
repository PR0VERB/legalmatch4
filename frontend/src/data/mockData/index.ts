// Main export file for all mock data
// This file provides a centralized access point for all mock data used throughout the LegalMatch application

// Import all data for internal use
import { mockUsers, getUserById, getClientUsers, getLawyerUsers } from './users';
// Import mock auth users and service
import { mockAuthUsers, mockAuthService } from '../../services/mockAuth';
import { mockLawyers, mockPracticeAreas, mockLawyerProfiles, getLawyerById, getLawyersByPracticeArea, getAvailableLawyers, getPracticeAreaById } from './lawyers';
import { mockConsultations, mockAvailabilitySlots, mockCalendarEvents, mockTimeSlotBookings, getConsultationById, getConsultationsByUserId, getConsultationsByLawyerId, getUpcomingConsultations, getConsultationsByStatus, getAvailabilityForDate, getCalendarEventsForLawyer, getBookedSlotsForDate } from './consultations';
import { mockMessages, mockChatSessions, mockWebSocketMessages, mockTypingIndicators, getMessagesByConsultationId, getChatSessionByConsultationId, getChatSessionsByUserId, getActiveChatSessions, getUnreadMessagesCount, getMessageById, getRecentMessages, getFileMessages } from './messages';
import { mockLegalQueries, mockLawyerMatches, mockLegalIntakeForms, getQueryById, getQueriesByUserId, getQueriesByStatus, getQueriesByPracticeArea, getLawyerMatchesForQuery, getPendingQueries, getMatchedQueries, getCompletedQueries, getRecentQueries, getHighConfidenceQueries, searchQueries, simulateAIMatching } from './legalQueries';
import { mockReviews, mockDisputes, getReviewById, getReviewsByLawyerId, getReviewsByUserId, getReviewsByConsultationId, getReviewsByRating, getAverageRatingForLawyer, getRecentReviews, getHighRatedReviews, getAnonymousReviews, getPublicReviews, getReviewsWithComments, getDisputeById, getDisputesByUserId, getDisputesByStatus, getOpenDisputes, getResolvedDisputes, getDisputesByConsultationId, getReviewStatistics } from './reviews';
import { mockFileUploads, mockLawyerFileUploads, mockVerificationDocuments, getFileUploadById, getFileUploadsByUserId, getFileUploadsByConsultationId, getFileUploadsByMimeType, getLawyerFileUploadById, getLawyerFileUploadsByUserId, getLawyerFileUploadsByCategory, getPublicLawyerFiles, getVerificationDocumentById, getVerificationDocumentsByLawyerId, getVerificationDocumentsByStatus, getVerificationDocumentsByType, getPendingVerificationDocuments, getApprovedVerificationDocuments, getRejectedVerificationDocuments, getFileStatistics, getLawyerFileStatistics, getVerificationStatistics } from './documents';
import { mockPayments, mockPaymentIntents, mockEarningTransactions, mockPayoutRequests, getPaymentById, getPaymentsByUserId, getPaymentsByConsultationId, getPaymentsByStatus, getPaymentsByMethod, getCompletedPayments, getPendingPayments, getFailedPayments, getRefundedPayments, getRecentPayments, getEarningTransactionById, getEarningTransactionsByConsultationId, getEarningTransactionsByStatus, getCompletedEarnings, getPendingEarnings, getPayoutRequestById, getPayoutRequestsByLawyerId, getPayoutRequestsByStatus, getCompletedPayouts, getPendingPayouts, getFailedPayouts, getPaymentStatistics, getEarningStatistics, getPayoutStatistics, createMockPaymentIntent } from './payments';
import { mockLawyerOnboardingData, mockVerificationStatuses, mockLawyerAvailability, mockLawyerDashboardStats, mockMonthlyEarnings, getOnboardingDataByEmail, getVerificationStatusByLawyerId, getAvailabilityByLawyerId, getDashboardStatsByLawyerId, getMonthlyEarningsByLawyerId, getVerifiedLawyers, getPendingVerificationLawyers, getPartiallyVerifiedLawyers, getLawyersWhoCanAcceptClients, calculateOnboardingProgress, validateOnboardingStep, generateChartData, completeOnboarding } from './onboarding';

// Re-export all data and functions
// User data exports
export {
  mockUsers,
  getUserById,
  getClientUsers,
  getLawyerUsers
} from './users';

// Auth data exports
export {
  mockAuthUsers,
  mockAuthService
} from '../../services/mockAuth';

// Mock Auth Context and Hooks exports
export { MockAuthProvider, MockAuthContext } from '../../contexts/MockAuthContext';
export {
  useMockAuth,
  useMockAuthState,
  useMockAuthActions,
  useMockUser,
  useMockRoleAccess,
  useMockAuthLoading,
  useMockTokens,
  useMockAuthGuard,
  useMockProfile,
  useMockRoleSwitch,
  // Aliases for drop-in replacement
  useMockAuth as useAuth,
  useMockAuthState as useAuthState,
  useMockAuthActions as useAuthActions,
  useMockUser as useUser,
  useMockRoleAccess as useRoleAccess,
  useMockAuthLoading as useAuthLoading,
  useMockTokens as useTokens,
  useMockAuthGuard as useAuthGuard,
  useMockProfile as useProfile,
  useMockRoleSwitch as useRoleSwitch
} from '../../hooks/useMockAuth';

// Lawyer data exports
export {
  mockLawyers,
  mockPracticeAreas,
  mockLawyerProfiles,
  getLawyerById,
  getLawyersByPracticeArea,
  getAvailableLawyers,
  getPracticeAreaById
} from './lawyers';

// Consultation data exports
export {
  mockConsultations,
  mockAvailabilitySlots,
  mockCalendarEvents,
  mockTimeSlotBookings,
  getConsultationById,
  getConsultationsByUserId,
  getConsultationsByLawyerId,
  getUpcomingConsultations,
  getConsultationsByStatus,
  getAvailabilityForDate,
  getCalendarEventsForLawyer,
  getBookedSlotsForDate
} from './consultations';

// Message data exports
export {
  mockMessages,
  mockChatSessions,
  mockWebSocketMessages,
  mockTypingIndicators,
  getMessagesByConsultationId,
  getChatSessionByConsultationId,
  getChatSessionsByUserId,
  getActiveChatSessions,
  getUnreadMessagesCount,
  getMessageById,
  getRecentMessages,
  getFileMessages
} from './messages';

// Legal query data exports
export {
  mockLegalQueries,
  mockLawyerMatches,
  mockLegalIntakeForms,
  getQueryById,
  getQueriesByUserId,
  getQueriesByStatus,
  getQueriesByPracticeArea,
  getLawyerMatchesForQuery,
  getPendingQueries,
  getMatchedQueries,
  getCompletedQueries,
  getRecentQueries,
  getHighConfidenceQueries,
  searchQueries,
  simulateAIMatching
} from './legalQueries';

// Review data exports
export {
  mockReviews,
  mockDisputes,
  getReviewById,
  getReviewsByLawyerId,
  getReviewsByUserId,
  getReviewsByConsultationId,
  getReviewsByRating,
  getAverageRatingForLawyer,
  getRecentReviews,
  getHighRatedReviews,
  getAnonymousReviews,
  getPublicReviews,
  getReviewsWithComments,
  getDisputeById,
  getDisputesByUserId,
  getDisputesByStatus,
  getOpenDisputes,
  getResolvedDisputes,
  getDisputesByConsultationId,
  getReviewStatistics
} from './reviews';

// Document data exports
export {
  mockFileUploads,
  mockLawyerFileUploads,
  mockVerificationDocuments,
  getFileUploadById,
  getFileUploadsByUserId,
  getFileUploadsByConsultationId,
  getFileUploadsByMimeType,
  getLawyerFileUploadById,
  getLawyerFileUploadsByUserId,
  getLawyerFileUploadsByCategory,
  getPublicLawyerFiles,
  getVerificationDocumentById,
  getVerificationDocumentsByLawyerId,
  getVerificationDocumentsByStatus,
  getVerificationDocumentsByType,
  getPendingVerificationDocuments,
  getApprovedVerificationDocuments,
  getRejectedVerificationDocuments,
  getFileStatistics,
  getLawyerFileStatistics,
  getVerificationStatistics
} from './documents';

// Payment data exports
export {
  mockPayments,
  mockPaymentIntents,
  mockEarningTransactions,
  mockPayoutRequests,
  getPaymentById,
  getPaymentsByUserId,
  getPaymentsByConsultationId,
  getPaymentsByStatus,
  getPaymentsByMethod,
  getCompletedPayments,
  getPendingPayments,
  getFailedPayments,
  getRefundedPayments,
  getRecentPayments,
  getEarningTransactionById,
  getEarningTransactionsByConsultationId,
  getEarningTransactionsByStatus,
  getCompletedEarnings,
  getPendingEarnings,
  getPayoutRequestById,
  getPayoutRequestsByLawyerId,
  getPayoutRequestsByStatus,
  getCompletedPayouts,
  getPendingPayouts,
  getFailedPayouts,
  getPaymentStatistics,
  getEarningStatistics,
  getPayoutStatistics,
  createMockPaymentIntent
} from './payments';

// Onboarding data exports
export {
  mockLawyerOnboardingData,
  mockVerificationStatuses,
  mockLawyerAvailability,
  mockLawyerDashboardStats,
  mockMonthlyEarnings,
  getOnboardingDataByEmail,
  getVerificationStatusByLawyerId,
  getAvailabilityByLawyerId,
  getDashboardStatsByLawyerId,
  getMonthlyEarningsByLawyerId,
  getVerifiedLawyers,
  getPendingVerificationLawyers,
  getPartiallyVerifiedLawyers,
  getLawyersWhoCanAcceptClients,
  calculateOnboardingProgress,
  validateOnboardingStep,
  generateChartData,
  completeOnboarding
} from './onboarding';

// Consolidated data access functions
export const getAllMockData = () => ({
  users: mockUsers,
  authUsers: mockAuthUsers,
  lawyers: mockLawyers,
  practiceAreas: mockPracticeAreas,
  consultations: mockConsultations,
  messages: mockMessages,
  chatSessions: mockChatSessions,
  legalQueries: mockLegalQueries,
  reviews: mockReviews,
  disputes: mockDisputes,
  fileUploads: mockFileUploads,
  payments: mockPayments,
  earningTransactions: mockEarningTransactions,
  payoutRequests: mockPayoutRequests,
  onboardingData: mockLawyerOnboardingData,
  verificationStatuses: mockVerificationStatuses
});

// Mock authentication helper functions
export const getMockAuthData = () => ({
  users: mockAuthUsers,
  service: mockAuthService,
  getUsersByRole: (role: string) => mockAuthService.getUsersByRole(role as any),
  getAllUsers: () => mockAuthService.getAllMockUsers(),
});

// Data validation and consistency checks
export const validateDataConsistency = () => {
  const issues: string[] = [];
  
  // Check if all consultation lawyers exist
  mockConsultations.forEach(consultation => {
    const lawyer = getLawyerById(consultation.lawyerId);
    if (!lawyer) {
      issues.push(`Consultation ${consultation.id} references non-existent lawyer ${consultation.lawyerId}`);
    }
    
    const user = getUserById(consultation.userId);
    if (!user) {
      issues.push(`Consultation ${consultation.id} references non-existent user ${consultation.userId}`);
    }
  });
  
  // Check if all messages reference valid consultations
  mockMessages.forEach(message => {
    const consultation = getConsultationById(message.consultationId);
    if (!consultation) {
      issues.push(`Message ${message.id} references non-existent consultation ${message.consultationId}`);
    }
  });
  
  // Check if all reviews reference valid consultations and lawyers
  mockReviews.forEach(review => {
    const consultation = getConsultationById(review.consultationId);
    if (!consultation) {
      issues.push(`Review ${review.id} references non-existent consultation ${review.consultationId}`);
    }
    
    const lawyer = getLawyerById(review.lawyerId);
    if (!lawyer) {
      issues.push(`Review ${review.id} references non-existent lawyer ${review.lawyerId}`);
    }
  });
  
  // Check if all payments reference valid consultations
  mockPayments.forEach(payment => {
    const consultation = getConsultationById(payment.consultationId);
    if (!consultation) {
      issues.push(`Payment ${payment.id} references non-existent consultation ${payment.consultationId}`);
    }
  });
  
  return {
    isValid: issues.length === 0,
    issues
  };
};

// Statistics aggregation
export const getApplicationStatistics = () => {
  const totalUsers = mockUsers.length;
  const totalLawyers = mockLawyers.length;
  const totalConsultations = mockConsultations.length;
  const totalMessages = mockMessages.length;
  const totalReviews = mockReviews.length;
  const totalPayments = mockPayments.length;
  
  const completedConsultations = getConsultationsByStatus('completed').length;
  const completedPayments = getCompletedPayments().length;
  const totalRevenue = getCompletedPayments().reduce((sum, payment) => sum + payment.amount, 0);
  
  const averageRating = mockReviews.reduce((sum, review) => sum + review.rating, 0) / mockReviews.length;
  
  return {
    users: {
      total: totalUsers,
      clients: getClientUsers().length,
      lawyers: getLawyerUsers().length
    },
    lawyers: {
      total: totalLawyers,
      verified: getVerifiedLawyers().length,
      available: getAvailableLawyers().length
    },
    consultations: {
      total: totalConsultations,
      completed: completedConsultations,
      completionRate: Math.round((completedConsultations / totalConsultations) * 100)
    },
    payments: {
      total: totalPayments,
      completed: completedPayments,
      totalRevenue,
      averagePayment: Math.round((totalRevenue / completedPayments) * 100) / 100,
      successRate: Math.round((completedPayments / totalPayments) * 100)
    },
    engagement: {
      totalMessages,
      totalReviews,
      averageRating: Math.round(averageRating * 10) / 10,
      messagesPerConsultation: Math.round((totalMessages / totalConsultations) * 10) / 10
    }
  };
};

// Search functionality across all data
export const globalSearch = (searchTerm: string) => {
  const term = searchTerm.toLowerCase();
  
  const results = {
    lawyers: mockLawyers.filter(lawyer => 
      lawyer.firstName.toLowerCase().includes(term) ||
      lawyer.lastName.toLowerCase().includes(term) ||
      lawyer.bio.toLowerCase().includes(term) ||
      lawyer.practiceAreas.some(area => area.name.toLowerCase().includes(term))
    ),
    consultations: mockConsultations.filter(consultation =>
      consultation.notes?.toLowerCase().includes(term)
    ),
    legalQueries: searchQueries(searchTerm),
    reviews: mockReviews.filter(review =>
      review.comment?.toLowerCase().includes(term)
    ),
    practiceAreas: mockPracticeAreas.filter(area =>
      area.name.toLowerCase().includes(term) ||
      area.description.toLowerCase().includes(term)
    )
  };
  
  return results;
};

// Export types for convenience
export type {
  User,
  Lawyer,
  PracticeArea,
  Consultation,
  Message,
  ChatSession,
  LegalQuery,
  LawyerMatch,
  Review,
  Dispute,
  FileUpload,
  Payment,
  PaymentIntent,
  EarningTransaction,
  PayoutRequest,
  LawyerOnboardingData,
  VerificationStatus,
  LawyerDashboardStats
} from '../../types';