// User Types (simplified, no authentication)
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  createdAt: string;
  updatedAt: string;
}

// Lawyer Types
export interface Lawyer {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  practiceAreas: PracticeArea[];
  bio: string;
  experience: number;
  hourlyRate: number;
  consultationFee: number;
  rating: number;
  reviewCount: number;
  isVerified: boolean;
  isAvailable: boolean;
  profileImage?: string;
  location: string;
  languages: string[];
  education: Education[];
  certifications: string[];
  slaCompliance: number; // Percentage
  responseTime: number; // Average response time in minutes
  createdAt: string;
  updatedAt: string;
}

export interface Education {
  institution: string;
  degree: string;
  year: number;
}

// Practice Area Types
export interface PracticeArea {
  id: string;
  name: string;
  description: string;
  slug: string;
}

// Legal Query and Matching Types
export interface LegalQuery {
  id: string;
  userId: string;
  description: string;
  practiceArea?: PracticeArea;
  confidence: number;
  status: 'pending' | 'matched' | 'completed';
  createdAt: string;
  updatedAt: string;
}

export interface LawyerMatch {
  lawyer: Lawyer;
  score: number;
  reasons: string[];
  estimatedFee: {
    min: number;
    max: number;
  };
}

// Consultation Types
export interface Consultation {
  id: string;
  userId: string;
  lawyerId: string;
  lawyer: Lawyer;
  queryId: string;
  scheduledAt: string;
  duration: number; // in minutes
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  meetingType: 'virtual' | 'in_person';
  meetingLink?: string;
  notes?: string;
  fee: number;
  paymentStatus: 'pending' | 'paid' | 'refunded';
  createdAt: string;
  updatedAt: string;
}

export interface TimeSlot {
  start: string;
  end: string;
  available: boolean;
}

export interface AvailabilitySlot {
  date: string;
  slots: TimeSlot[];
}

// Chat and Messaging Types
export interface Message {
  id: string;
  consultationId: string;
  senderId: string;
  senderType: 'user' | 'lawyer';
  content: string;
  messageType: 'text' | 'file' | 'system';
  fileUrl?: string;
  fileName?: string;
  fileSize?: number;
  isEncrypted: boolean;
  readAt?: string;
  createdAt: string;
}

export interface ChatSession {
  id: string;
  consultationId: string;
  participants: {
    user: User;
    lawyer: Lawyer;
  };
  lastMessage?: Message;
  unreadCount: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// File Types
export interface FileUpload {
  id: string;
  userId: string;
  consultationId?: string;
  fileName: string;
  originalName: string;
  fileSize: number;
  mimeType: string;
  url: string;
  isEncrypted: boolean;
  uploadedAt: string;
}

// Payment Types
export interface Payment {
  id: string;
  userId: string;
  consultationId: string;
  amount: number;
  currency: string;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'refunded';
  paymentMethod: 'stripe' | 'ozow';
  paymentIntentId?: string;
  transactionId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentIntent {
  clientSecret: string;
  amount: number;
  currency: string;
}

// Review and Rating Types
export interface Review {
  id: string;
  userId: string;
  lawyerId: string;
  consultationId: string;
  rating: number; // 1-5
  comment?: string;
  isAnonymous: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Dispute {
  id: string;
  userId: string;
  consultationId: string;
  reason: string;
  description: string;
  status: 'open' | 'investigating' | 'resolved' | 'closed';
  resolution?: string;
  createdAt: string;
  updatedAt: string;
}

// API Response Types
export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ApiError {
  message: string;
  code?: string;
  details?: Record<string, any>;
}

// Form Types
export interface LegalIntakeForm {
  description: string;
  practiceArea?: string;
  urgency: 'low' | 'medium' | 'high';
  budget?: {
    min: number;
    max: number;
  };
  preferredContactMethod: 'email' | 'phone' | 'chat';
  additionalInfo?: string;
}

export interface BookingForm {
  lawyerId: string;
  date: string;
  timeSlot: string;
  meetingType: 'virtual' | 'in_person';
  notes?: string;
}

// UI State Types
export interface LoadingState {
  isLoading: boolean;
  error?: string;
}

export interface FilterOptions {
  practiceAreas: string[];
  priceRange: {
    min: number;
    max: number;
  };
  rating: number;
  availability: 'all' | 'available' | 'today';
  sortBy: 'rating' | 'price' | 'experience' | 'response_time';
  sortOrder: 'asc' | 'desc';
}

// Notification Types
export interface Notification {
  id: string;
  userId: string;
  type: 'consultation_reminder' | 'message_received' | 'payment_confirmed' | 'review_request';
  title: string;
  message: string;
  isRead: boolean;
  actionUrl?: string;
  createdAt: string;
}

// WebSocket Types
export interface WebSocketMessage {
  type: 'message' | 'typing' | 'user_joined' | 'user_left' | 'file_upload';
  payload: any;
  timestamp: string;
}

export interface TypingIndicator {
  userId: string;
  isTyping: boolean;
}

// Lawyer Portal Specific Types

// Lawyer Onboarding Types
export interface LawyerOnboardingData {
  // Step 1: Basic Information
  basicInfo: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    profileImage?: File;
  };
  
  // Step 2: Professional Details
  professionalDetails: {
    lpcNumber: string;
    yearsOfExperience: number;
    firmName?: string;
    firmAddress?: string;
    position?: string;
  };
  
  // Step 3: Practice Areas
  practiceAreas: {
    areaId: string;
    expertiseLevel: 'beginner' | 'intermediate' | 'expert';
  }[];
  
  // Step 4: Rates & Availability
  ratesAndAvailability: {
    hourlyRate: number;
    consultationFee: number;
    minimumSessionDuration: number;
    initialAvailability: AvailabilitySlot[];
  };
  
  // Step 5: Documents
  documents: {
    lpcCertificate: File;
    idDocument: File;
    qualifications: File[];
    additionalCertifications?: File[];
  };
  
  // Step 6: Profile Review
  profileReview: {
    bio: string;
    specializations: string[];
    languages: string[];
    acceptTerms: boolean;
  };
}

// Lawyer Profile Management Types
export interface LawyerProfile extends Lawyer {
  bankDetails?: {
    accountHolder: string;
    bankName: string;
    accountNumber: string;
    branchCode: string;
  };
  taxNumber?: string;
  businessRegistration?: string;
  portfolioItems: PortfolioItem[];
  testimonials: Testimonial[];
}

export interface PortfolioItem {
  id: string;
  title: string;
  description: string;
  practiceArea: string;
  outcome?: string;
  year: number;
  isPublic: boolean;
}

export interface Testimonial {
  id: string;
  clientName: string;
  content: string;
  rating: number;
  practiceArea: string;
  isVerified: boolean;
  createdAt: string;
}

// Availability Management Types
export interface LawyerAvailability {
  id: string;
  lawyerId: string;
  dayOfWeek: number; // 0-6 (Sunday-Saturday)
  startTime: string; // HH:mm format
  endTime: string; // HH:mm format
  isRecurring: boolean;
  specificDate?: string; // For one-time availability
  hourlyRate?: number; // Override default rate
  isActive: boolean;
}

export interface AvailabilityPattern {
  dayOfWeek: number;
  timeSlots: {
    startTime: string;
    endTime: string;
    hourlyRate?: number;
  }[];
}

// Client Management (CRM) Types
export interface LawyerClient {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  totalConsultations: number;
  totalSpent: number;
  lastConsultation?: string;
  status: 'active' | 'inactive' | 'blocked';
  notes: LawyerNote[];
  tags: string[];
  createdAt: string;
}

export interface LawyerNote {
  id: string;
  content: string;
  isPrivate: boolean; // Only visible to lawyer
  createdAt: string;
  updatedAt: string;
}

export interface ClientIntakeSummary {
  consultationId: string;
  clientId: string;
  practiceArea: string;
  urgency: 'low' | 'medium' | 'high';
  description: string;
  budget?: {
    min: number;
    max: number;
  };
  documents: FileUpload[];
  createdAt: string;
}

// Earnings and Payout Types
export interface LawyerEarnings {
  totalEarnings: number;
  pendingPayouts: number;
  completedConsultations: number;
  averageRating: number;
  monthlyEarnings: MonthlyEarning[];
  recentTransactions: EarningTransaction[];
}

export interface MonthlyEarning {
  month: string; // YYYY-MM format
  earnings: number;
  consultations: number;
  averageRate: number;
}

export interface EarningTransaction {
  id: string;
  consultationId: string;
  clientName: string;
  amount: number;
  fee: number; // Platform fee
  netAmount: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  payoutDate?: string;
  createdAt: string;
}

export interface PayoutRequest {
  id: string;
  lawyerId: string;
  amount: number;
  bankDetails: {
    accountHolder: string;
    bankName: string;
    accountNumber: string;
    branchCode: string;
  };
  status: 'pending' | 'processing' | 'completed' | 'failed';
  requestedAt: string;
  processedAt?: string;
  failureReason?: string;
}

// Verification Types
export interface VerificationDocument {
  id: string;
  lawyerId: string;
  documentType: 'lpc_certificate' | 'id_document' | 'qualification' | 'certification';
  fileName: string;
  fileUrl: string;
  status: 'pending' | 'approved' | 'rejected';
  uploadedAt: string;
  reviewedAt?: string;
  reviewNotes?: string;
}

export interface VerificationStatus {
  overall: 'pending' | 'partial' | 'verified' | 'rejected';
  documents: {
    lpcCertificate: 'pending' | 'approved' | 'rejected';
    idDocument: 'pending' | 'approved' | 'rejected';
    qualifications: 'pending' | 'approved' | 'rejected';
  };
  profileReview: 'pending' | 'approved' | 'rejected';
  canAcceptClients: boolean;
}

// Dashboard and Analytics Types
export interface LawyerDashboardStats {
  totalEarnings: number;
  monthlyEarnings: number;
  totalConsultations: number;
  monthlyConsultations: number;
  averageRating: number;
  responseTime: number; // in minutes
  upcomingConsultations: Consultation[];
  recentMessages: Message[];
  pendingReviews: number;
  conversionRate: number; // percentage
  chartData: {
    earnings: ChartDataPoint[];
    consultations: ChartDataPoint[];
  };
}

export interface ChartDataPoint {
  date: string;
  value: number;
}

// Calendar and Scheduling Types
export interface CalendarEvent {
  id: string;
  title: string;
  start: string;
  end: string;
  type: 'consultation' | 'availability' | 'blocked';
  consultationId?: string;
  clientName?: string;
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  meetingLink?: string;
  notes?: string;
}

export interface TimeSlotBooking {
  date: string;
  startTime: string;
  endTime: string;
  isBooked: boolean;
  consultationId?: string;
  clientName?: string;
}

// File Management Types
export interface LawyerFileUpload extends FileUpload {
  category: 'client_documents' | 'templates' | 'certificates' | 'portfolio';
  isPublic: boolean;
  description?: string;
}

// Data Export Types
export interface ExportRequest {
  type: 'consultations' | 'earnings' | 'clients' | 'all';
  format: 'csv' | 'pdf' | 'excel';
  dateRange: {
    start: string;
    end: string;
  };
  includeDetails: boolean;
}

// Form Types for Lawyer Portal
export interface LawyerProfileUpdateForm {
  firstName: string;
  lastName: string;
  phone: string;
  bio: string;
  hourlyRate: number;
  consultationFee: number;
  languages: string[];
  specializations: string[];
  profileImage?: File;
}

export interface AvailabilityForm {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  isRecurring: boolean;
  specificDate?: string;
}

export interface ClientNoteForm {
  content: string;
  isPrivate: boolean;
}

// Notification Types for Lawyers
export interface LawyerNotification {
  id: string;
  userId: string;
  type: 'new_consultation' | 'consultation_reminder' | 'payment_received' | 'review_received' | 'verification_update';
  title: string;
  message: string;
  isRead: boolean;
  actionUrl?: string;
  createdAt: string;
}